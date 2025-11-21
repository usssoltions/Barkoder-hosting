import React, { Component } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

class BarcodeScanner extends Component {
  constructor(props) {
    super(props);
    
    this.Barkoder = null;
    this.ready = false;
    this.version = 'Barkoder version: ';
    this.scanResult = '';
    
    this.state = {
      ready: this.ready,
      version: this.version,
      scanResult: this.scanResult,
      error: null
    };

    this.startScanner = this.startScanner.bind(this);
    this.stopScanner = this.stopScanner.bind(this);
    this.resultCallback = this.resultCallback.bind(this);
  }

  async componentDidMount() {
    // Load Barkoder SDK
    const script = document.createElement('script');
    // You need to place barkoder-umd.js in your app's static files directory
    // and update this path accordingly
    script.src = '/barkoder-umd.js'; // Update this path to where you host the file
    script.async = false;
    
    script.onload = async () => {
      try {
        // Initialize Barkoder SDK
        // Make sure barkoder.wasm is in the same directory as your HTML page
        this.Barkoder = await window.Barkoder.initialize("PEmBIohr9EZXgCkySoetbwP4gvOfMcGzgxKPL2X6uqMoYVlKblRSjbfKyhc5w5aenxYjT70lZahofIUDEMV-V3M5sgLtgHM9SMCdXZ5R9_ADY4R-Rq2pEmwb1lwjNTAP7KdBEmLvKup43Ed1g5JYNS7nYNeGuAzeexmcNWsKqtPHOOjGZZbB0Wy9ZWI-3N2v4bBrofZGVPSCRXDYpYA8GSzbY2PS6ZdcMqGhUS75Uz9uhtZyHroXUoJFIdQKa1WerngJOpEFLV-NLAT7KZGR0qENmkLGclZSMwbLpgVtBwA.");
        
        // Configure scanner
        this.Barkoder.setEnabledDecoders(
          this.Barkoder.constants.Decoders.Code128 |
          this.Barkoder.constants.Decoders.Code39 |
          this.Barkoder.constants.Decoders.EAN13 |
          this.Barkoder.constants.Decoders.QR |
          this.Barkoder.constants.Decoders.PDF417
        );
        
        this.Barkoder.setCameraResolution(this.Barkoder.constants.CameraResolution.FHD);
        this.Barkoder.setDecodingSpeed(this.Barkoder.constants.DecodingSpeed.Normal);
        
        this.scannerReadyListener();
      } catch (err) {
        this.setState({ error: 'Failed to initialize Barkoder: ' + err.message });
        console.error(err);
      }
    };
    
    script.onerror = () => {
      this.setState({ error: 'Failed to load Barkoder SDK. Make sure barkoder-umd.js is accessible at /barkoder-umd.js' });
    };
    
    document.body.appendChild(script);
  }

  componentWillUnmount() {
    if (this.Barkoder) {
      this.stopScanner();
    }
  }

  scannerReadyListener() {
    this.version = 'Barkoder version: ' + this.Barkoder.getVersion().barkoderFullVersion;
    this.ready = true;
    
    this.setState({
      ready: this.ready,
      version: this.version
    });
  }

  resultCallback(result) {
    if ((typeof result.type === 'string') && (result.type === 'Error')) {
      this.scanResult = result.type + ": " + result.error.message;
    } else if (result.resultsCount === 1) {
      this.scanResult = result.barcodeTypeName + '\n' + result.textualData;
    }
    
    this.setState({
      scanResult: this.scanResult
    });
  }

  startScanner() {
    if (!this.Barkoder) {
      this.setState({ error: 'Barkoder not initialized yet' });
      return;
    }
    
    this.scanResult = '';
    this.setState({
      scanResult: this.scanResult,
      error: null
    });
    
    this.Barkoder.startScanner(this.resultCallback);
  }

  stopScanner() {
    if (this.Barkoder) {
      this.Barkoder.stopScanner();
    }
  }

  render() {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Barcode Scanner</h1>
            <p className="text-slate-600">Powered by Barkoder SDK</p>
          </div>

          {this.state.error && (
            <Card className="p-4 bg-red-50 border-red-200">
              <p className="text-sm text-red-800">{this.state.error}</p>
            </Card>
          )}

          <Card className="p-8">
            {/* Barkoder Container - MUST have id="barkoder-container" */}
            <div 
              id="barkoder-container"
              className="w-full h-[500px] bg-slate-900 rounded-lg mb-6"
            />

            {/* Control Buttons */}
            <div className="flex gap-4 justify-center mb-6">
              <Button
                onClick={this.startScanner}
                disabled={!this.state.ready}
                className="bg-green-600 hover:bg-green-700 px-8 py-6 text-lg"
              >
                Start Scanner
              </Button>
              <Button
                onClick={this.stopScanner}
                disabled={!this.state.ready}
                variant="outline"
                className="px-8 py-6 text-lg"
              >
                Stop Scanner
              </Button>
            </div>

            {/* Status Info */}
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-lg">
                <code className="text-sm text-slate-700">
                  {this.state.version}
                </code>
              </div>
              
              {this.state.scanResult && (
                <Card className="p-4 bg-green-50 border-green-200">
                  <h3 className="font-semibold text-green-900 mb-2">Scan Result:</h3>
                  <pre className="text-sm text-green-800 whitespace-pre-wrap break-words">
                    <code>{this.state.scanResult}</code>
                  </pre>
                </Card>
              )}
            </div>

            {!this.state.ready && !this.state.error && (
              <p className="text-center text-slate-500 mt-4">Loading Barkoder SDK...</p>
            )}
          </Card>

          {/* Instructions */}
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">📝 Setup Instructions:</h3>
            <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
              <li>Place <code className="bg-blue-100 px-1 rounded">barkoder-umd.js</code> in your app's accessible directory</li>
              <li>Place <code className="bg-blue-100 px-1 rounded">barkoder.wasm</code> in the same directory as your HTML page</li>
              <li>Update the script src path in the code (currently set to <code className="bg-blue-100 px-1 rounded">/barkoder-umd.js</code>)</li>
              <li>Replace <code className="bg-blue-100 px-1 rounded">"your_license_key_here"</code> with your actual Barkoder license key</li>
            </ol>
          </Card>
        </div>
      </div>
    );
  }
}

export default BarcodeScanner;