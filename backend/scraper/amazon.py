from backend.scraper.base import BaseScraper
from typing import List, Dict
from datetime import datetime
import asyncio
import random
from playwright.async_api import async_playwright
from backend.utils.logger import setup_logger

logger = setup_logger(__name__)

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/119.0",
]

class AmazonScraper(BaseScraper):
    def __init__(self, url: str):
        super().__init__(url)
        if "/dp/" in self.url and "product-reviews" not in self.url:
            parts = self.url.split("/dp/")
            if len(parts) > 1:
                asin = parts[1].split("/")[0].split("?")[0]
                self.url = f"https://www.amazon.com/product-reviews/{asin}/"

    async def _extract_reviews_from_page(self, page) -> List[Dict]:
        reviews_data = []
        try:
            boxes = await page.query_selector_all('div[data-hook="review"]')
            for box in boxes:
                name, stars, title, date, description, verified = None, None, None, None, None, False
                try:
                    name_el = await box.query_selector('.a-profile-name')
                    if name_el: name = await name_el.inner_text()
                except Exception: pass

                try:
                    stars_el = await box.query_selector('[data-hook="review-star-rating"]')
                    if stars_el: 
                        stars_text = await stars_el.inner_text()
                        stars = float(stars_text.split(' out')[0])
                except Exception: pass

                try:
                    title_el = await box.query_selector('[data-hook="review-title"]')
                    if title_el:
                        title_full = await title_el.inner_text()
                        if "out of 5 stars" in title_full:
                            title = title_full.split("out of 5 stars\n")[-1].strip()
                        else:
                            title = title_full.strip()
                except Exception: pass

                try:
                    date_el = await box.query_selector('[data-hook="review-date"]')
                    if date_el:
                        date_text = await date_el.inner_text()
                        datetime_str = date_text.split(' on ')[-1]
                        date_obj = datetime.strptime(datetime_str, '%B %d, %Y')
                        date = date_obj.strftime("%Y-%m-%d")
                except Exception: pass

                try:
                    desc_el = await box.query_selector('[data-hook="review-body"]')
                    if desc_el: description = await desc_el.inner_text()
                except Exception: pass

                try:
                    verified_el = await box.query_selector('[data-hook="avp-badge"]')
                    verified = verified_el is not None
                except Exception: pass

                reviews_data.append({
                    "reviewer_name": name,
                    "rating": stars,
                    "review_title": title,
                    "review_date": date,
                    "review_text": description,
                    "verified_purchase": verified,
                    "product_url": self.url,
                    "source_website": "Amazon"
                })
        except Exception as e:
            logger.error(f"Error extracting reviews from page: {e}")
        return reviews_data

    async def scrape(self, max_pages: int = 5) -> List[Dict]:
        all_reviews = []
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(
                user_agent=random.choice(USER_AGENTS),
                viewport={'width': 1920, 'height': 1080}
            )
            page = await context.new_page()

            for page_no in range(1, max_pages + 1):
                page_url = f"{self.url}?ie=UTF8&reviewerType=all_reviews&pageNumber={page_no}"
                logger.info(f"Scraping Amazon page {page_no}: {page_url}")

                retries = 3
                for attempt in range(retries):
                    try:
                        # Polite delay
                        await asyncio.sleep(random.uniform(2.0, 5.0))
                        
                        response = await page.goto(page_url, timeout=30000, wait_until="domcontentloaded")
                        
                        if response and response.status == 503:
                            logger.warning(f"Amazon blocked request (503) on attempt {attempt+1}. Retrying...")
                            await asyncio.sleep(10 * (attempt + 1))
                            continue
                            
                        # Check for captcha
                        captcha = await page.query_selector('form[action="/errors/validateCaptcha"]')
                        if captcha:
                            logger.error(f"CAPTCHA encountered on page {page_no}. Halting scrape.")
                            break
                        
                        reviews = await self._extract_reviews_from_page(page)
                        if not reviews:
                            logger.info(f"No reviews found on page {page_no}. Assuming end of reviews.")
                            break

                        all_reviews.extend(reviews)
                        break # Success, move to next page
                        
                    except Exception as e:
                        logger.error(f"Attempt {attempt+1} failed on page {page_no}: {e}")
                        if attempt == retries - 1:
                            logger.error(f"Max retries reached for page {page_no}.")
                            
                # Check if we should halt due to captcha or no reviews
                captcha = await page.query_selector('form[action="/errors/validateCaptcha"]')
                if captcha or not reviews:
                    break

            await browser.close()
            
        return all_reviews
