import React, { useEffect, useState } from 'react';
import { Upload, FileText, Trash2, CheckCircle, Clock, AlertCircle, Search, Globe } from 'lucide-react';
import { documentService } from '../services/api';
import { DocumentItem } from '../types';
import { formatDate } from '../utils/formatters';

export const Documents: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [docType, setDocType] = useState('tax_document');
  const [uploadError, setUploadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const data = await documentService.getAll();
      setDocuments(data);
    } catch (err) {
      console.error('Failed to load documents', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Only PDF documents are supported.');
      return;
    }

    setUploading(true);
    setUploadError('');
    try {
      await documentService.upload(file, docType);
      fetchDocuments();
    } catch (err: any) {
      setUploadError(err.response?.data?.detail || 'Failed to upload and index document');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await documentService.delete(id);
      fetchDocuments();
    } catch (err) {
      console.error('Failed to delete document', err);
    }
  };

  const filteredDocuments = documents.filter((doc) =>
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.document_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Document Management & Vector Store</h1>
          <p className="text-xs text-slate-400 mt-0.5">Upload PDF tax guides, W-2 forms, or statements for RAG indexing</p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
          <Globe className="w-3.5 h-3.5 text-brand-400" />
          <span className="text-slate-400 font-medium">Knowledge Base: <strong className="text-slate-200">US Jurisdiction</strong></span>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div className="bg-slate-900 border-2 border-dashed border-slate-800 hover:border-brand-500/50 rounded-2xl p-8 text-center space-y-4 transition-all">
        <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center mx-auto">
          <Upload className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="font-bold text-slate-200 text-sm">Upload Financial PDF Document</h3>
          <p className="text-xs text-slate-500">PDF documents up to 15MB are chunked and indexed into ChromaDB / Qdrant</p>
        </div>

        {uploadError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 max-w-md mx-auto">
            {uploadError}
          </div>
        )}

        <div className="flex items-center justify-center gap-4 max-w-sm mx-auto">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-brand-500"
          >
            <option value="tax_document">Tax Document (W-2, 1099, Guide)</option>
            <option value="income_statement">Income / Pay stub</option>
            <option value="portfolio">Investment Portfolio</option>
            <option value="receipt">Receipt / Invoice</option>
          </select>

          <label className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer shadow-lg shadow-brand-500/20 transition-all flex items-center gap-2">
            {uploading ? 'Processing & Indexing...' : 'Browse File'}
            <input
              type="file"
              accept=".pdf"
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Document List Table (Requirement 23) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg space-y-3">
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Indexed Documents ({documents.length})</h2>
          
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 w-56"
            />
          </div>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/60 text-slate-400 uppercase border-b border-slate-800">
            <tr>
              <th className="px-6 py-3.5 font-semibold">Document Name</th>
              <th className="px-6 py-3.5 font-semibold">Type</th>
              <th className="px-6 py-3.5 font-semibold">Jurisdiction</th>
              <th className="px-6 py-3.5 font-semibold">Status</th>
              <th className="px-6 py-3.5 font-semibold">Vector Chunks</th>
              <th className="px-6 py-3.5 font-semibold">Uploaded</th>
              <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filteredDocuments.map((doc) => {
              const detectedYear = doc.filename.includes('2024') ? '2024' : '2026';
              return (
                <tr key={doc.id} className="hover:bg-slate-850/50 transition-colors">
                  <td className="px-6 py-4 font-medium flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-brand-400 flex-shrink-0" />
                    <div className="truncate max-w-[220px]">
                      <span className="truncate block">{doc.filename}</span>
                      <span className="text-[10px] text-slate-500 font-mono">Tax Year: {detectedYear}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-400 font-mono uppercase">{doc.document_type}</td>
                  <td className="px-6 py-4 text-slate-300 font-medium">United States (US)</td>
                  <td className="px-6 py-4">
                    {doc.status === 'INDEXED' && (
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 w-fit">
                        <CheckCircle className="w-3 h-3" /> INDEXED
                      </span>
                    )}
                    {doc.status === 'PROCESSING' && (
                      <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 w-fit">
                        <Clock className="w-3 h-3 animate-spin" /> PROCESSING
                      </span>
                    )}
                    {doc.status === 'FAILED' && (
                      <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 w-fit">
                        <AlertCircle className="w-3 h-3" /> FAILED
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-mono font-semibold text-brand-400">{doc.chunk_count} chunks</td>
                  <td className="px-6 py-4 font-mono text-slate-400">{formatDate(doc.uploaded_at)}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                      title="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
