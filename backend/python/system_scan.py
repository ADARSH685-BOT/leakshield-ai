#!/usr/bin/env python3
"""
System Vulnerability Scanner
Scans files in a directory for vulnerabilities and outputs JSON results
"""

import os
import sys
import json
import argparse
from vuln_model import VulnerabilityScanner
from datetime import datetime

def scan_directory(directory_path, max_files=100):
    """
    Scan all files in a directory recursively for vulnerabilities.
    """
    scanner = VulnerabilityScanner()
    results = {
        'scanned_at': datetime.utcnow().isoformat() + 'Z',
        'directory': directory_path,
        'total_files': 0,
        'vulnerable_files': 0,
        'total_vulnerabilities': 0,
        'files': [],
        'vulnerabilities': []
    }

    file_count = 0

    for root, dirs, files in os.walk(directory_path):
        for file in files:
            if file_count >= max_files:
                break

            filepath = os.path.join(root, file)

            # Skip binary files and common non-text files
            if any(filepath.endswith(ext) for ext in ['.exe', '.dll', '.bin', '.jpg', '.png', '.gif', '.pdf', '.zip']):
                continue

            try:
                file_result = scanner.scan_file(filepath)
                results['files'].append(file_result)
                results['total_files'] += 1

                if 'issues' in file_result and file_result['issues']:
                    results['vulnerable_files'] += 1
                    results['total_vulnerabilities'] += len(file_result['issues'])
                    results['vulnerabilities'].extend([
                        {
                            'fileName': os.path.basename(filepath),
                            'filePath': filepath,
                            'type': issue['type'],
                            'line': issue['line'],
                            'content': issue['content'],
                            'severity': 'high' if issue['type'] in ['hardcoded_password', 'api_key', 'private_key'] else 'medium',
                            'timestamp': datetime.utcnow().isoformat() + 'Z'
                        }
                        for issue in file_result['issues']
                    ])

                file_count += 1

            except Exception as e:
                results['files'].append({
                    'file': filepath,
                    'error': str(e),
                    'scanned_at': datetime.utcnow().isoformat() + 'Z'
                })

        if file_count >= max_files:
            break

    return results

def main():
    parser = argparse.ArgumentParser(description='System Vulnerability Scanner')
    parser.add_argument('--directory', type=str, default='.', help='Directory to scan')
    parser.add_argument('--max-files', type=int, default=100, help='Maximum number of files to scan')
    parser.add_argument('--output', type=str, choices=['json', 'text'], default='json', help='Output format')

    args = parser.parse_args()

    try:
        results = scan_directory(args.directory, args.max_files)

        if args.output == 'json':
            print(json.dumps(results, indent=2))
        else:
            print(f"Scanned directory: {results['directory']}")
            print(f"Total files scanned: {results['total_files']}")
            print(f"Vulnerable files: {results['vulnerable_files']}")
            print(f"Total vulnerabilities: {results['total_vulnerabilities']}")
            print("\nVulnerabilities found:")
            for vuln in results['vulnerabilities']:
                print(f"  {vuln['fileName']}:{vuln['line']} - {vuln['type']} ({vuln['severity']})")

    except Exception as e:
        error_result = {
            'error': str(e),
            'scanned_at': datetime.utcnow().isoformat() + 'Z'
        }
        if args.output == 'json':
            print(json.dumps(error_result))
        else:
            print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
