from backend.scraper.amazon import AmazonScraper
from backend.scraper.base import BaseScraper
from urllib.parse import urlparse

class ScraperFactory:
    @staticmethod
    def get_scraper(url: str) -> BaseScraper:
        domain = urlparse(url).netloc.lower()
        if "amazon" in domain:
            return AmazonScraper(url)
        
        # As more scrapers are added (Flipkart, BestBuy, Trustpilot), they get routed here
        # For now, default or raise exception
        return AmazonScraper(url)
