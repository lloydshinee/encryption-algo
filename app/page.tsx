'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { encrypt, decrypt, type Algorithm, type EncryptResult } from '@/lib/crypto';
import { Shield, Lock, Unlock, Copy, Check, Loader2, Key, Hash, ScanEye, ScanLine } from 'lucide-react';

export default function Home() {
  const [algorithm, setAlgorithm] = useState<Algorithm>('3DES');
  const [password, setPassword] = useState('');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEncrypt = async () => {
    if (!password || !inputText) {
      setError('Please enter both password and text to encrypt');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      const result = encrypt(algorithm, inputText, password);
      setOutputText(JSON.stringify(result, null, 2));
    } catch (e) {
      setError(`Encryption failed: ${e instanceof Error ? e.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDecrypt = async () => {
    if (!password || !inputText) {
      setError('Please enter both password and encrypted text');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      const parsed: EncryptResult = JSON.parse(inputText);
      const result = decrypt(algorithm, parsed, password);
      setOutputText(result);
    } catch (e) {
      setError(`Decryption failed: ${e instanceof Error ? e.message : 'Invalid format'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0a0a0f] to-[#0a0a0f]" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyNTYzZWIiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
      
      <div className="relative min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-xl space-y-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 animate-pulse-glow">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-black tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-cyan-400 bg-clip-text text-transparent">
                  CRYPTO
                </span>
                <span className="text-white">ENCRYPT</span>
              </h1>
              <p className="text-slate-400 text-lg max-w-md mx-auto">
                Military-grade encryption for your sensitive data
              </p>
            </div>
          </div>

          <Card className="bg-[#12121a]/80 backdrop-blur-xl border border-slate-800 shadow-2xl shadow-black/50">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-lg font-semibold text-white">
                  <div className={`p-2 rounded-lg ${mode === 'encrypt' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                    {mode === 'encrypt' ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
                  </div>
                  {mode === 'encrypt' ? 'Encrypt Data' : 'Decrypt Data'}
                </CardTitle>
                <div className="flex gap-1">
                  {[
                    { mode: 'encrypt' as const, icon: Lock, label: 'Encrypt' },
                    { mode: 'decrypt' as const, icon: Unlock, label: 'Decrypt' },
                  ].map(({ mode: m, icon: Icon, label }) => (
                    <Button
                      key={m}
                      variant={mode === m ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setMode(m)}
                      disabled={loading}
                      className={`${mode === m 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      } transition-all duration-200`}
                    >
                      <Icon className="h-4 w-4 mr-1.5" />
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
              <CardDescription className="text-slate-400">
                Secure your data with industry-leading algorithms
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-3 gap-3">
                {(['3DES', 'Serpent', 'RC6'] as Algorithm[]).map((algo) => (
                  <button
                    key={algo}
                    onClick={() => setAlgorithm(algo)}
                    disabled={loading}
                    className={`relative p-3 rounded-xl border transition-all duration-200 ${
                      algorithm === algo
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                        : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1.5">
                      <Key className="h-5 w-5" />
                      <span className="text-xs font-medium">{algo}</span>
                    </div>
                    {algorithm === algo && (
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 animate-pulse" />
                    )}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-300 text-sm font-medium flex items-center gap-2">
                  <Key className="h-4 w-4 text-slate-500" />
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your secret key"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="input" className="text-slate-300 text-sm font-medium flex items-center gap-2">
                  <Hash className="h-4 w-4 text-slate-500" />
                  {mode === 'encrypt' ? 'Plaintext' : 'Encrypted JSON'}
                </Label>
                <Textarea
                  id="input"
                  placeholder={mode === 'encrypt' ? 'Enter your message to encrypt...' : 'Paste encrypted JSON here...'}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="min-h-[140px] bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 font-mono text-sm resize-none"
                />
              </div>

              {error && (
                <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  {error}
                </div>
              )}

              <Button 
                onClick={mode === 'encrypt' ? handleEncrypt : handleDecrypt} 
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-blue-600/25 transition-all duration-200 hover:shadow-blue-600/40"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {mode === 'encrypt' ? (
                      <>
                        <ScanLine className="h-5 w-5 mr-2" />
                        Encrypt Now
                      </>
                    ) : (
                      <>
                        <ScanEye className="h-5 w-5 mr-2" />
                        Decrypt Now
                      </>
                    )}
                  </>
                )}
              </Button>

              <Separator className="bg-slate-800" />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="output" className="text-slate-300 text-sm font-medium flex items-center gap-2">
                    <Hash className="h-4 w-4 text-slate-500" />
                    Output
                  </Label>
                  {outputText && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleCopy}
                      className="text-slate-400 hover:text-white hover:bg-slate-800 h-8"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 mr-1.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-1.5" />
                          Copy
                        </>
                      )}
                    </Button>
                  )}
                </div>
                <Textarea
                  id="output"
                  readOnly
                  placeholder="Your encrypted/decrypted output will appear here..."
                  value={outputText}
                  className="min-h-[140px] bg-slate-900/50 border-slate-700 text-slate-300 placeholder:text-slate-600 font-mono text-sm resize-none"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-center gap-6 text-slate-500 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>PBKDF2 Key Derivation</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span>100,000 Iterations</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-500" />
              <span>CBC Mode</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
