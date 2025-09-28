const axios = require('axios');
const cheerio = require('cheerio');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

class WebScraper {
    constructor(targetUrl) {
        this.targetUrl = targetUrl;
        this.siteName = this.extractSiteName(targetUrl);
        this.csvFilename = `${this.siteName}-links.csv`;
        this.links = [];
    }

    extractSiteName(url) {
        try {
            const urlObj = new URL(url);
            let hostname = urlObj.hostname.replace(/^www\./, '');
            let siteName = hostname.split('.')[0];
            return siteName;
        } catch (error) {
            console.error('Invalid URL provided:', error.message);
            return 'unknown-site';
        }
    }

    async fetchWebpage() {
        try {
            console.log(`Fetching webpage: ${this.targetUrl}`);
            const response = await axios.get(this.targetUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                },
                timeout: 10000
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching webpage:', error.message);
            throw error;
        }
    }

    extractLinks(html) {
        const $ = cheerio.load(html);
        const links = [];
        const baseUrl = new URL(this.targetUrl);

        $('a[href]').each((index, element) => {
            let href = $(element).attr('href');
            let linkText = $(element).text().trim() || 'No text';

            if (!href) return;

            const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|svg|webp|ico)$/i;
            if (imageExtensions.test(href)) return;

            if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;

            try {
                if (href.startsWith('//')) {
                    href = baseUrl.protocol + href;
                } else if (href.startsWith('/')) {
                    href = `${baseUrl.origin}${href}`;
                } else if (!href.startsWith('http')) {
                    href = new URL(href, this.targetUrl).href;
                }

                links.push({
                    url: href,
                    text: linkText,
                    type: this.categorizeLink(href, baseUrl.hostname)
                });
            } catch (error) {
                console.warn(`Skipping invalid link: ${href}`);
            }
        });

        const uniqueLinks = links.filter((link, index, self) => 
            index === self.findIndex(l => l.url === link.url)
        );

        return uniqueLinks;
    }

    categorizeLink(url, baseHostname) {
        try {
            const linkUrl = new URL(url);
            if (linkUrl.hostname === baseHostname) {
                return 'Internal';
            } else {
                return 'External';
            }
        } catch (error) {
            return 'Unknown';
        }
    }

    async saveToCSV() {
        const csvWriter = createCsvWriter({
            path: this.csvFilename,
            header: [
                { id: 'url', title: 'URL' },
                { id: 'text', title: 'Link Text' },
                { id: 'type', title: 'Type' }
            ]
        });

        try {
            await csvWriter.writeRecords(this.links);
            console.log(`\nLinks saved successfully to: ${this.csvFilename}`);
            console.log(`Total links found: ${this.links.length}`);

            const internalLinks = this.links.filter(link => link.type === 'Internal').length;
            const externalLinks = this.links.filter(link => link.type === 'External').length;
            
            console.log(`   - Internal links: ${internalLinks}`);
            console.log(`   - External links: ${externalLinks}`);
        } catch (error) {
            console.error('Error saving to CSV:', error.message);
            throw error;
        }
    }

    async scrape() {
        try {
            console.log(`Starting web scraper for: ${this.targetUrl}`);
            console.log(`Output file: ${this.csvFilename}\n`);

            const html = await this.fetchWebpage();
            this.links = this.extractLinks(html);

            if (this.links.length === 0) {
                console.log('⚠️  No links found on the webpage.');
                return;
            }

            await this.saveToCSV();
        } catch (error) {
            console.error('Scraping failed:', error.message);
            process.exit(1);
        }
    }
}

// Main execution
async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log(`
🕷️  Simple Node.js Web Scraper

Usage: node scraper.js <website-url>

Example:
  node scraper.js https://example.com
  node scraper.js https://www.github.com

The scraper will:
- Extract all links from the specified website
- Filter out image links
- Save results to a CSV file named after the site
- Categorize links as Internal or External
        `);
        process.exit(1);
    }

    const targetUrl = args[0];
    
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        console.error('Please provide a valid URL starting with http:// or https://');
        process.exit(1);
    }

    const scraper = new WebScraper(targetUrl);
    await scraper.scrape();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = WebScraper;