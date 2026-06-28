import requests
from bs4 import BeautifulSoup
from datetime import datetime
from backend.scraper.base import BaseScraper
from typing import List, Dict
from backend.utils.logger import setup_logger

logger = setup_logger(__name__)

class AmazonScraper(BaseScraper):
    def __init__(self, url: str):
        super().__init__(url)
        # Attempt to transform to review page if it's a product page
        if "/dp/" in self.url and "product-reviews" not in self.url:
            parts = self.url.split("/dp/")
            if len(parts) > 1:
                asin = parts[1].split("/")[0].split("?")[0]
                self.url = f"https://www.amazon.com/product-reviews/{asin}/"

    async def scrape(self, max_pages: int = 5) -> List[Dict]:
        reviews_data = []
        
        for page_no in range(1, max_pages + 1):
            params = {
                'ie': 'UTF8',
                'reviewerType': 'all_reviews',
                'pageNumber': page_no,
            }
            
            # TODO: In a real production environment with Playwright, we would use it here.
            # Using requests + BS4 as the starting point from the original repo, but structured.
            response = requests.get(self.url, headers=self.headers, params=params)
            
            if response.status_code != 200:
                logger.warning(f"Failed to fetch page {page_no}. Status: {response.status_code}")
                break
                
            soup = BeautifulSoup(response.text, 'lxml')
            boxes = soup.select('div[data-hook="review"]')
            
            if not boxes:
                break # No more reviews
                
            for box in boxes:
                try:
                    name = box.select_one('[class="a-profile-name"]').text.strip()
                except Exception:
                    name = None

                try:
                    stars_text = box.select_one('[data-hook="review-star-rating"]').text.strip()
                    stars = float(stars_text.split(' out')[0])
                except Exception:
                    stars = None

                try:
                    title = box.select_one('[data-hook="review-title"]').text.strip()
                    # Remove 'x out of 5 stars' from title if it exists
                    if "out of 5 stars" in title:
                        title = title.split("out of 5 stars\n")[-1].strip()
                except Exception:
                    title = None

                try:
                    datetime_str = box.select_one('[data-hook="review-date"]').text.strip().split(' on ')[-1]
                    date_obj = datetime.strptime(datetime_str, '%B %d, %Y')
                    date = date_obj.strftime("%Y-%m-%d")
                except Exception:
                    date = None

                try:
                    description = box.select_one('[data-hook="review-body"]').text.strip()
                except Exception:
                    description = None
                    
                try:
                    verified = bool(box.select_one('[data-hook="avp-badge"]'))
                except Exception:
                    verified = False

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
                
        return reviews_data
