from vuln_model import VulnerabilityScanner

def test_scan():
    scanner = VulnerabilityScanner()
    sample_content = "password = '12345'\napi_key = 'ABC123XYZ'"
    result = scanner.scan_content(sample_content)
    print("Scan result:", result)

if __name__ == "__main__":
    test_scan()
