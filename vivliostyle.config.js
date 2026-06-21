/** @type {import('@vivliostyle/cli').VivliostyleConfigSchema} */
module.exports = {
  title: 'Markdownサンプル',
  author: 'Your Name',
  language: 'ja',
  size: '210mm 148mm',
  theme: '@vivliostyle/theme-slide',
  entry: [
    'src/sample-slide.md',
  ],
  output: [
    {
      path: 'output/sample-slide.pdf',
      format: 'pdf',
    },
  ],
};
