function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('PANTAUIN — Website Performance, Server & UX Audit')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
