import * as d3 from 'd3';
import { formatTime } from './formatTime';

export type WaveformOptions = {
  margin?: { top: number; right: number; bottom: number; left: number };
  barGap?: number;    // 0..1: share of each slot left empty between bars
  labelStep?: number; // seconds between time labels
};

// Colors come from CSS variables in index.css, so the waveform follows light/dark theme.
// They must be applied with .style(), because SVG attributes don't understand var().
const BAR_COLOR = 'var(--wave-bar)';
const GRID_COLOR = 'var(--wave-grid)';
const LABEL_COLOR = 'var(--wave-label)';

export function drawWaveform(
  container: HTMLElement,
  peaks: number[],
  duration: number,
  options: WaveformOptions = {}
): void {
    const {
    margin = { top: 8, right: 16, bottom: 24, left: 16 },
    barGap = 0.3,
    labelStep = 30,
    } = options;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const innerHeight = height - margin.top - margin.bottom;
    const centerY = margin.top + innerHeight / 2;

    const x = d3.scaleBand<number>()
                .domain(d3.range(peaks.length))
                .range([margin.left, width - margin.right])
                .paddingInner(barGap);
    const y = d3.scaleLinear().domain([0, 1]).range([0, innerHeight]);  

    const time = d3
        .scaleLinear()
        .domain([0, duration])
        .range([margin.left, width - margin.right]);

    const ticks = d3.range(0, duration, labelStep);

    container.replaceChildren();

    const svg = d3
            .create('svg')
            .attr('width', width)
            .attr('height', height)
            .style('display', 'block');
    
    const grid = svg.append('g').style('stroke', GRID_COLOR).attr('stroke-width', 0.5);

    grid
    .append('g')
    .selectAll('line')
    .data(ticks)
    .join('line')
    .attr('x1', t => time(t) + 0.5)
    .attr('x2', t => time(t) + 0.5)
    .attr('y1', margin.top)
    .attr('y2', height - margin.bottom);

    grid
    .append('g')
    .selectAll('line')
    .data(d3.range(5)) // 5 rows: top, 1/4, center, 3/4, bottom
    .join('line')
    .attr('x1', margin.left)
    .attr('x2', width - margin.right)
    .attr('y1', i => margin.top + (i * innerHeight) / 4 + 0.5)
    .attr('y2', i => margin.top + (i * innerHeight) / 4 + 0.5);

      // 5. Bars, centered vertically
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

    // 6. Time axis at the bottom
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
    
    container.append(svg.node()!);
}