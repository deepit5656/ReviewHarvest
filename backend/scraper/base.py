from abc import ABC, abstractmethod
from typing import List, Dict

class BaseScraper(ABC):
    def __init__(self, url: str):
        self.url = url
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
        }

    @abstractmethod
    async def scrape(self, max_pages: int = 5) -> List[Dict]:
        """
        Main method to perform the scraping.
        Returns a list of dictionaries, where each dict represents a single review.
        """
        pass

    def _extract_product_id(self) -> str:
        """Helper to extract product ID from URL if applicable"""
        return ""
