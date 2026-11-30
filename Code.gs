function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('GAMON — Audit Performa, Server & UX Website')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
