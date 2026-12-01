export function getPeaks(buffer: AudioBuffer, count: number): number[] {
  const data = buffer.getChannelData(0);
  const blockSize = Math.floor(data.length / count);
  const peaks: number[] = [];

  for (let i = 0; i < count; i++) {
    let sum = 0;
    for (let j = 0; j < blockSize; j++) {
      sum += Math.abs(data[i * blockSize + j]);
    }
    peaks.push(sum / blockSize);
  }

  const max = Math.max(...peaks) || 1; // || 1 avoids division by zero for a silent file
  return peaks.map(p => p / max);
}