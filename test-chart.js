const fs = require('fs');
const path = require('path');
const chartService = require('./src/chartService');

async function test() {
  console.log('Testing Chart Generator...');

  try {
    const media = await chartService.generateChartMedia({
      type: 'bar',
      title: 'Quarterly Sales Test',
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      data: [150, 230, 180, 320],
      datasetLabel: 'Units Sold'
    });

    const outputPath = path.join(__dirname, 'test_output.png');
    fs.writeFileSync(outputPath, Buffer.from(media.data, 'base64'));

    console.log(`✅ Chart generated successfully!`);
    console.log(`Saved sample image to: ${outputPath}`);
    console.log(`MimeType: ${media.mimetype}`);
    console.log(`Filename: ${media.filename}`);
  } catch (err) {
    console.error('❌ Chart generation test failed:', err);
  }
}

test();
