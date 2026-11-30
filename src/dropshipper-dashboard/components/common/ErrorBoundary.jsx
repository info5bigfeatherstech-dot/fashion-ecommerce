import React, { Component } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { Button } from '../ui/button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/dropshipper/products';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center p-6 font-['Montserrat',sans-serif]">
          <div className="max-w-md w-full bg-white border border-[#EDE7DD] rounded-2xl p-6 sm:p-8 shadow-sm text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#C1443D]/10 text-[#C1443D] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-[#14120F] font-['Playfair_Display',serif] mb-2">
              {this.props.fallbackTitle || 'Something went wrong'}
            </h3>

            <p className="text-sm text-[#6B6560] mb-6">
              An unexpected error occurred while loading this view. You can reload or return to the catalog.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={this.handleReload}
                className="w-full sm:w-auto"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reload View
              </Button>
              <Button
                size="sm"
                onClick={this.handleGoHome}
                className="w-full sm:w-auto"
              >
                <Home className="w-4 h-4 mr-2" />
                Products Catalog
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
