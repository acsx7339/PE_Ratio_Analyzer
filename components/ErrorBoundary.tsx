import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
    }

    static getDerivedStateFromError(error: Error): Partial<State> {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({
            error,
            errorInfo,
        });
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                    <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl border border-red-100 p-12">
                        <div className="text-center">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
                                <i className="fas fa-exclamation-triangle text-3xl text-red-600"></i>
                            </div>

                            <h1 className="text-3xl font-black text-slate-800 mb-4">
                                哎呀！發生錯誤了
                            </h1>

                            <p className="text-slate-600 mb-8 leading-relaxed">
                                應用程式遇到了一個意外的問題。請嘗試重新整理頁面，或稍後再試。
                            </p>

                            {process.env.NODE_ENV === 'development' && this.state.error && (
                                <div className="bg-slate-900 text-white p-6 rounded-2xl mb-6 text-left overflow-auto max-h-64">
                                    <p className="font-bold text-red-400 mb-2">錯誤詳情：</p>
                                    <pre className="text-xs font-mono">
                                        {this.state.error.toString()}
                                        {this.state.errorInfo?.componentStack}
                                    </pre>
                                </div>
                            )}

                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={this.handleReset}
                                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition-colors"
                                >
                                    <i className="fas fa-redo mr-2"></i>
                                    重試
                                </button>

                                <button
                                    onClick={() => window.location.href = '/'}
                                    className="px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-full hover:bg-slate-300 transition-colors"
                                >
                                    <i className="fas fa-home mr-2"></i>
                                    回到首頁
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
