import * as d3 from 'd3';
import { formatTime } from './formatTime';

export type WaveformOptions = {
  margin?: { top: number; right: number; bottom: number; left: number };
  barGap?: number;
  labelStep?: number;
  getCurrentTime?: () => number;
  onSeek?: (seconds: number) => void;
};

const BAR_COLOR = '#13a30e';
const GRID_COLOR = 'var(--wave-grid)';
const LABEL_COLOR = 'var(--wave-label)';
const CURSOR_COLOR = '#0e91a3';
const TRIANGLE_W = 12;
const TRIANGLE_H = 8;

export function drawWaveform(
  container: HTMLElement,
  peaks: number[],
  duration: number,
  options: WaveformOptions = {},
): () => void {
    const {
        margin = { top: 8, right: 16, bottom: 24, left: 16 },
        barGap = 0.3,
        labelStep = 30,
        getCurrentTime,
        onSeek,
    } = options;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const innerHeight = height - margin.top - margin.bottom;
    const centerY = margin.top + innerHeight / 2;

    const clampTime = (s: number) => Math.max(0, Math.min(s, duration));
    const toSeconds = (px: number) => clampTime(time.invert(px)); // pixels → second

    const x = d3.scaleBand<number>()
                .domain(d3.range(peaks.length))
                .range([margin.left, width - margin.right])
                .paddingInner(barGap);
    const y = d3.scaleLinear().domain([0, 1]).range([0, innerHeight]);  

    const time = d3
        .scaleLinear()
        .domain([0, duration])
        .range([margin.left, width - margin.right]);

    // Seconds where vertical grid lines and time labels go: [0, 30, 60, ...] (every labelStep seconds)
    const ticks = d3.range(0, duration, labelStep);

    container.replaceChildren();

    // Root <svg> element: created in memory (not on the page yet), appended to the container at the end
    const svg = d3
            .create('svg')
            .attr('width', width)
            .attr('height', height)
            .style('display', 'block');
    
    // Group for all grid lines: color and thickness are set once here and inherited by every <line>
    const grid = svg.append('g').style('stroke', GRID_COLOR).attr('stroke-width', 0.5);

    // Vertical grid lines: one per tick (0:00, 0:30, 1:00, ...), from top to bottom
    grid
    .append('g')
    .selectAll('line')
    .data(ticks)
    .join('line')
    .attr('x1', t => time(t) + 0.5)
    .attr('x2', t => time(t) + 0.5)
    .attr('y1', margin.top)
    .attr('y2', height - margin.bottom);

    // Horizontal grid lines: 5 lines that split the height into 4 equal parts, from left to right
    grid
    .append('g')
    .selectAll('line')
    .data(d3.range(5))
    .join('line')
    .attr('x1', margin.left)
    .attr('x2', width - margin.right)
    .attr('y1', i => margin.top + (i * innerHeight) / 4 + 0.5)
    .attr('y2', i => margin.top + (i * innerHeight) / 4 + 0.5);

    // Waveform bars: one <rect> per peak, height = loudness, centered on the middle line
    svg
    .append('g')
    .style('fill', BAR_COLOR)
    .selectAll('rect')
    .data(peaks)
    .join('rect')
    .attr('x', (_, i) => x(i) ?? 0)
    .attr('y', d => centerY - y(d) / 2)
    .attr('width', x.bandwidth())
    .attr('height', d => y(d))
    .attr('rx', x.bandwidth() / 2);

    // Time axis at the bottom: labels (0:00, 0:30, ...) under the vertical grid lines
    svg
    .append('g')
    .attr('transform', `translate(0, ${height - margin.bottom})`)
    .style('color', LABEL_COLOR)
    .style('font-size', '11px')
    .call(
      d3
        .axisBottom(time)
        .tickValues(ticks)
        .tickFormat(t => formatTime(Number(t)))
        .tickSize(0)
        .tickPadding(8)
    )
    .call(g => g.select('.domain').remove());

    // Cursor group (bar + triangle): moved as a whole via translate(x), ignores the mouse
    const cursor = svg
    .append('g')
    .attr('transform', `translate(${time(0)}, 0)`)
    .style('pointer-events', 'none');

    cursor
    .append('rect')
    .attr('x', -1)
    .attr('y', margin.top)
    .attr('width', 2)
    .attr('height', innerHeight)
    .style('fill', CURSOR_COLOR);

    cursor
    .append('path')
    .attr('d', `M ${-TRIANGLE_W / 2} ${margin.top - TRIANGLE_H}
                L ${TRIANGLE_W / 2} ${margin.top - TRIANGLE_H}
                L 0 ${margin.top} Z`)
    .style('fill', CURSOR_COLOR);


    let lastX = NaN;
    const placeCursor = (seconds: number) => {
        const px = time(clampTime(seconds));
        if (px === lastX) return; // nothing changed → don't touch the DOM
        lastX = px;
        cursor.attr('transform', `translate(${px}, 0)`);
    };

    let dragging = false;

    const timer = d3.timer(() => {
        if (dragging || !getCurrentTime) return;
        placeCursor(getCurrentTime());
    });

    // 2. Drag to rewind: a transparent layer on top of everything catches the mouse
    const hitArea = svg
        .append('rect')
        .attr('x', margin.left)
        .attr('y', 0)
        .attr('width', width - margin.left - margin.right)
        .attr('height', height)
        .style('fill', 'transparent')
        .style('cursor', 'pointer');

    hitArea.call(
        d3.drag<SVGRectElement, undefined>()
        .on('start', event => {
            dragging = true;
            hitArea.style('cursor', 'grabbing');
            placeCursor(toSeconds(event.x));
        })
        .on('drag', event => {
            placeCursor(toSeconds(event.x)); // preview only, the sound is not touched
        })
        .on('end', event => {
            dragging = false;
            hitArea.style('cursor', 'pointer');
            onSeek?.(toSeconds(event.x));    // commit: rewind the sound
        }),
    );

    
    container.append(svg.node()!);

    return () => {
        timer.stop();               // otherwise it keeps running after unmount or a new file
        container.replaceChildren();
    };
}