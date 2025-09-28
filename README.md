# Simple Node.js Web Scraper

A lightweight Node.js application that scrapes links from websites and exports them to CSV files.

## Features

- Scrapes all links from a given website
- Filters out image links automatically
- Saves results to CSV file named after the site
- Categorizes links as Internal or External
- Handles relative and absolute URLs
- Removes duplicate links
- User-friendly console output

## Installation

1. Navigate to the project directory:
   ```bash
   cd simple-node-scraper
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

Run the scraper with a website URL:

```bash
node scraper.js <website-url>
```

### Examples

```bash
# Scrape GitHub homepage
node scraper.js https://github.com

# Scrape a news website
node scraper.js https://news.ycombinator.com

# Scrape any website
node scraper.js https://example.com
```

## Output

The scraper creates a CSV file named after the website (e.g., `github-links.csv`) containing:

- **URL**: The full link URL
- **Link Text**: The visible text of the link
- **Type**: Internal or External link classification

## Dependencies

- **axios**: For making HTTP requests
- **cheerio**: For parsing HTML and extracting links
- **csv-writer**: For generating CSV files

## Features in Detail

### Link Filtering
- Automatically excludes image links (jpg, png, gif, etc.)
- Skips mailto, tel, and javascript links
- Handles both relative and absolute URLs

### URL Processing
- Converts relative URLs to absolute URLs
- Removes duplicate links
- Validates URLs before processing

### Error Handling
- Graceful error handling for network issues
- Input validation for URLs
- Helpful error messages

## Example Output

```
Starting web scraper for: https://example.com
Output file: example-links.csv

Fetching webpage: https://example.com

Links saved successfully to: example-links.csv
Total links found: 25
   - Internal links: 15
   - External links: 10
```