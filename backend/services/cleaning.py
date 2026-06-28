import pandas as pd
import re
import emoji
from langdetect import detect, DetectorFactory
from bs4 import BeautifulSoup
from typing import List, Dict

# Ensure consistent language detection
DetectorFactory.seed = 0

class DataCleaningPipeline:
    @staticmethod
    def clean_html(text: str) -> str:
        if not text or pd.isna(text):
            return ""
        soup = BeautifulSoup(text, "html.parser")
        return soup.get_text(separator=" ", strip=True)

    @staticmethod
    def remove_emojis(text: str) -> str:
        if not text or pd.isna(text):
            return ""
        return emoji.replace_emoji(text, replace='')

    @staticmethod
    def normalize_whitespace(text: str) -> str:
        if not text or pd.isna(text):
            return ""
        return re.sub(r'\s+', ' ', str(text)).strip()

    @staticmethod
    def detect_language(text: str) -> str:
        if not text or pd.isna(text) or len(str(text).strip()) < 3:
            return "unknown"
        try:
            return detect(str(text))
        except Exception:
            return "unknown"

    @staticmethod
    def process_reviews(reviews: List[Dict]) -> List[Dict]:
        if not reviews:
            return []
            
        df = pd.DataFrame(reviews)
        
        # Deduplication based on review_text and reviewer_name
        df.drop_duplicates(subset=['review_text', 'reviewer_name'], inplace=True, keep='first')
        
        # Clean text fields
        text_fields = ['review_title', 'review_text', 'product_name']
        for field in text_fields:
            if field in df.columns:
                df[field] = df[field].apply(DataCleaningPipeline.clean_html)
                df[field] = df[field].apply(DataCleaningPipeline.remove_emojis)
                df[field] = df[field].apply(DataCleaningPipeline.normalize_whitespace)
                
        # Detect language based on review_text
        if 'review_text' in df.columns:
            df['language'] = df['review_text'].apply(DataCleaningPipeline.detect_language)
            
        # Clean ratings (ensure float)
        if 'rating' in df.columns:
            df['rating'] = pd.to_numeric(df['rating'], errors='coerce')
            
        return df.to_dict('records')
