const QuickChart = require('quickchart-js');
const { MessageMedia } = require('whatsapp-web.js');
const config = require('./config');

// Standard pleasing color palette
const COLOR_PALETTE = [
  '#3b82f6', // Blue
  '#10b981', // Green
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#14b8a6', // Teal
  '#6366f1'  // Indigo
];

/**
 * Generate a chart image and return it as a whatsapp-web.js MessageMedia object
 * @param {Object} params
 * @param {string} params.type - 'bar', 'line', 'pie', 'doughnut', 'radar'
 * @param {string} params.title - Chart title
 * @param {string[]} params.labels - X-axis or slice labels
 * @param {number[]} params.data - Numeric values
 * @param {string} [params.datasetLabel] - Label for dataset (e.g. "Revenue in USD")
 * @returns {Promise<MessageMedia>}
 */
async function generateChartMedia({ type = 'bar', title = 'Chart', labels = [], data = [], datasetLabel = 'Values' }) {
  const chart = new QuickChart();
  chart.setWidth(config.chartDefaults.width);
  chart.setHeight(config.chartDefaults.height);
  chart.setBackgroundColor(config.chartDefaults.backgroundColor);
  chart.setDevicePixelRatio(config.chartDefaults.devicePixelRatio);

  const normalizedType = ['bar', 'line', 'pie', 'doughnut', 'radar'].includes(type.toLowerCase())
    ? type.toLowerCase()
    : 'bar';

  // Dynamic colors based on chart type
  const isMultiColor = ['pie', 'doughnut'].includes(normalizedType);
  const backgroundColor = isMultiColor
    ? labels.map((_, i) => COLOR_PALETTE[i % COLOR_PALETTE.length])
    : COLOR_PALETTE[0];

  const borderColor = isMultiColor
    ? '#ffffff'
    : COLOR_PALETTE[0];

  const chartConfig = {
    type: normalizedType,
    data: {
      labels: labels,
      datasets: [
        {
          label: datasetLabel,
          data: data,
          backgroundColor: backgroundColor,
          borderColor: borderColor,
          borderWidth: 2,
          fill: normalizedType === 'line' ? false : true,
          tension: normalizedType === 'line' ? 0.3 : 0
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: Boolean(title),
          text: title,
          font: {
            size: 20,
            weight: 'bold'
          },
          padding: {
            top: 10,
            bottom: 20
          }
        },
        legend: {
          display: isMultiColor,
          position: 'bottom'
        }
      },
      scales: isMultiColor ? {} : {
        y: {
          beginAtZero: true,
          ticks: {
            font: { size: 12 }
          },
          grid: {
            color: '#e5e7eb'
          }
        },
        x: {
          ticks: {
            font: { size: 12 }
          },
          grid: {
            display: false
          }
        }
      }
    }
  };

  chart.setConfig(chartConfig);

  // Fetch as binary buffer
  const imageBuffer = await chart.toBinary();
  const base64Data = imageBuffer.toString('base64');
  const safeTitle = title.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 30) || 'chart';

  return new MessageMedia('image/png', base64Data, `${safeTitle}.png`);
}

/**
 * Generate a sample demo chart
 */
async function generateDemoChart() {
  return generateChartMedia({
    type: 'bar',
    title: 'Monthly Revenue Overview (Demo)',
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    data: [12500, 19200, 15800, 24000, 21500, 31000],
    datasetLabel: 'Revenue ($)'
  });
}

module.exports = {
  generateChartMedia,
  generateDemoChart
};
