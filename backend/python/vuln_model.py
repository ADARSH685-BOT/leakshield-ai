#!/usr/bin/env python3
"""
Advanced Python Vulnerability Detection Model
Uses machine learning-inspired pattern recognition and contextual analysis
"""

import re
import hashlib
import json
from datetime import datetime
import argparse
import sys

class VulnerabilityScanner:
    def __init__(self):
        # Define some example vulnerability patterns
        self.patterns = {
            'hardcoded_password': re.compile(r'password\s*=\s*[\'"].+[\'"]', re.IGNORECASE),
            'api_key': re.compile(r'api_key\s*=\s*[\'"].+[\'"]', re.IGNORECASE),
            'secret_token': re.compile(r'secret\s*=\s*[\'"].+[\'"]', re.IGNORECASE),
            'aws_key': re.compile(r'AKIA[0-9A-Z]{16}'),
            'private_key': re.compile(r'-----BEGIN PRIVATE KEY-----'),
        }

    def scan_content(self, content):
        """
        Scan the given content string for vulnerabilities.
        Returns a list of detected issues with details.
        """
        issues = []
        lines = content.split('\n')
        for i, line in enumerate(lines, start=1):
            for vuln_type, pattern in self.patterns.items():
                if pattern.search(line):
                    issue = {
                        'type': vuln_type,
                        'line': i,
                        'content': line.strip(),
                        'hash': hashlib.sha256(line.encode('utf-8')).hexdigest()
                    }
                    issues.append(issue)
        return issues

    def scan_file(self, filepath):
        """
        Scan a file for vulnerabilities.
        Returns a dict with filepath and list of issues.
        """
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            issues = self.scan_content(content)
            return {
                'file': filepath,
                'issues': issues,
                'scanned_at': datetime.utcnow().isoformat() + 'Z'
            }
        except Exception as e:
            return {
                'file': filepath,
                'error': str(e),
                'scanned_at': datetime.utcnow().isoformat() + 'Z'
            }

    def scan_files(self, filepaths):
        """
        Scan multiple files and return aggregated results.
        """
        results = []
        for filepath in filepaths:
            result = self.scan_file(filepath)
            results.append(result)
        return results

    def to_json(self, scan_results):
        """
        Convert scan results to JSON string.
        """
        return json.dumps(scan_results, indent=2)

# Command line interface
def main():
    parser = argparse.ArgumentParser(description='Vulnerability Scanner')
    parser.add_argument('--content', type=str, help='Content to scan')
    parser.add_argument('--file', type=str, help='File to scan')
    parser.add_argument('--files', nargs='+', help='Multiple files to scan')
    parser.add_argument('--output', type=str, choices=['json', 'text'], default='json', help='Output format')

    args = parser.parse_args()
    scanner = VulnerabilityScanner()

    results = None

    if args.content:
        issues = scanner.scan_content(args.content)
        results = issues

    elif args.file:
        results = scanner.scan_file(args.file)

    elif args.files:
        results = scanner.scan_files(args.files)

    else:
        print("Please provide --content or --file or --files argument", file=sys.stderr)
        sys.exit(1)

    if args.output == 'json':
        print(json.dumps(results, indent=2))
    else:
        # Human readable text output
        if isinstance(results, list):
            for result in results:
                if 'error' in result:
                    print(f"Error scanning {result['file']}: {result['error']}")
                else:
                    print(f"Scanned {result['file']}: {len(result['issues'])} issues found")
                    for issue in result['issues']:
                        print(f"  Line {issue['line']}: {issue['type']} - {issue['content']}")
        else:
            if 'error' in results:
                print(f"Error scanning {results['file']}: {results['error']}")
            else:
                print(f"Scanned {results['file']}: {len(results['issues'])} issues found")
                for issue in results['issues']:
                    print(f"  Line {issue['line']}: {issue['type']} - {issue['content']}")

if __name__ == "__main__":
    main()
