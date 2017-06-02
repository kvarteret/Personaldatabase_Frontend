import { KvarteretFrontendPage } from './app.po';

describe('kvarteret-frontend App', () => {
  let page: KvarteretFrontendPage;

  beforeEach(() => {
    page = new KvarteretFrontendPage();
  });

  it('should display message saying app works', () => {
    page.navigateTo();
    expect(page.getParagraphText()).toEqual('app works!');
  });
});
