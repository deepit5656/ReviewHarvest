from typing import List, Dict

class DataQualityEngine:
    @staticmethod
    def evaluate_quality(reviews: List[Dict]) -> Dict:
        """
        Evaluates the quality of a scraped dataset.
        Calculates completeness, validity, uniqueness, and a final Health Score.
        """
        if not reviews:
            return {
                "health_score": 0.0,
                "completeness_percent": 0.0,
                "duplicate_percent": 0.0,
                "validity_percent": 0.0,
                "consistency_percent": 0.0,
                "empty_reviews_count": 0,
                "missing_fields_count": 0,
                "language_distribution": {}
            }
            
        total = len(reviews)
        missing_count = 0
        invalid_rating_count = 0
        empty_reviews_count = 0
        inconsistent_count = 0
        languages = {}
        
        # Track for exact duplicates based on text and reviewer
        seen_reviews = set()
        duplicate_count = 0

        for r in reviews:
            # Completeness: Check if critical fields are missing
            if not r.get("review_text") or not r.get("rating"):
                missing_count += 1
                
            if not r.get("review_text") and not r.get("review_title"):
                empty_reviews_count += 1
                
            # Validity: Rating should be between 1 and 5
            rating = r.get("rating")
            if rating is not None and (rating < 1 or rating > 5):
                invalid_rating_count += 1
                
            # Consistency: e.g. verify if text is present when rating is present
            if r.get("rating") and not r.get("review_text"):
                inconsistent_count += 1
                
            # Duplicates
            identifier = f"{r.get('reviewer_name')}-{str(r.get('review_text'))[:50]}"
            if identifier in seen_reviews:
                duplicate_count += 1
            else:
                seen_reviews.add(identifier)
                
            # Language dist
            lang = r.get("language", "unknown")
            languages[lang] = languages.get(lang, 0) + 1

        completeness_percent = ((total - missing_count) / total) * 100
        validity_percent = ((total - invalid_rating_count) / total) * 100
        consistency_percent = ((total - inconsistent_count) / total) * 100
        duplicate_percent = (duplicate_count / total) * 100
        
        # Health Score Formula (Weights: 40% completeness, 30% validity, 20% uniqueness, 10% consistency)
        uniqueness_score = 100 - duplicate_percent
        health_score = (completeness_percent * 0.4) + (validity_percent * 0.3) + (uniqueness_score * 0.2) + (consistency_percent * 0.1)

        return {
            "health_score": round(health_score, 2),
            "completeness_percent": round(completeness_percent, 2),
            "duplicate_percent": round(duplicate_percent, 2),
            "validity_percent": round(validity_percent, 2),
            "consistency_percent": round(consistency_percent, 2),
            "empty_reviews_count": empty_reviews_count,
            "missing_fields_count": missing_count,
            "language_distribution": languages
        }
