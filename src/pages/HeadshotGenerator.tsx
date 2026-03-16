import { useState, useCallback } from 'react';
import { Upload, Download, QrCode, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import QRCodeDataUrl from '@/components/ui/qrcodedataurl';

export default function HeadshotGenerator() {
  const [uploadedImage, setUploadedImage] = useState<string>('');
  const [uploadedMimeType, setUploadedMimeType] = useState<string>('image/jpeg');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Sozlamalar
  const [selectedClothing, setSelectedClothing] = useState('kastyum');
  const [selectedExpression, setSelectedExpression] = useState('tabassum');
  const [numberOfPeople, setNumberOfPeople] = useState('1');
  const [selectedAge, setSelectedAge] = useState('original');
  const [selectedQuality, setSelectedQuality] = useState('yuqori');

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Iltimos, rasm faylini tanlang');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setUploadedImage(result);
      setUploadedMimeType(file.type);
      setGeneratedImages([]);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleGenerate = async () => {
    if (!uploadedImage) {
      toast.error('Avval rasmni yuklang');
      return;
    }

    setIsGenerating(true);
    setGeneratedImages([]);

    try {
      const base64Data = uploadedImage.split(',')[1];

      const { data, error } = await supabase.functions.invoke('generate-headshot', {
        body: {
          imageData: base64Data,
          mimeType: uploadedMimeType,
          clothing: selectedClothing,
          expression: selectedExpression,
          numberOfPeople: parseInt(numberOfPeople),
          age: selectedAge,
          quality: selectedQuality,
        },
      });

      if (error) {
        console.error('Xatolik:', error);
        toast.error('Rasm yaratishda xatolik yuz berdi');
        return;
      }

      if (data?.success && data?.images && Array.isArray(data.images)) {
        const generatedDataUrls = data.images.map((img: { imageData: string; mimeType: string }) => 
          `data:${img.mimeType};base64,${img.imageData}`
        );
        setGeneratedImages(generatedDataUrls);
        toast.success(`${generatedDataUrls.length} ta professional rasm yaratildi!`);
      } else {
        toast.error('Rasm yaratishda xatolik yuz berdi');
      }
    } catch (err) {
      console.error('Xatolik:', err);
      toast.error('Rasm yaratishda xatolik yuz berdi');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `professional-headshot-${index + 1}.png`;
    link.click();
  };

  const handleDownloadAll = () => {
    generatedImages.forEach((img, idx) => {
      setTimeout(() => handleDownload(img, idx), idx * 500);
    });
    toast.success('Barcha rasmlar yuklab olinmoqda...');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Photo Studio SI</h1>
            <p className="text-sm text-muted-foreground">AI Professional Headshot Generator</p>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <QrCode className="w-4 h-4 mr-2" />
                QR Kod
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ilovani Ulashing</DialogTitle>
              </DialogHeader>
              <div className="flex justify-center p-6">
                <QRCodeDataUrl data="https://app-a5vuwf63t341.appmedo.com" size={256} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Left: Upload & Settings */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-lg font-semibold">Sozlamalar</h2>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Kiyim</label>
                      <Select value={selectedClothing} onValueChange={setSelectedClothing}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="kastyum">Kastyum</SelectItem>
                          <SelectItem value="kofta">Kofta</SelectItem>
                          <SelectItem value="oq_kuylak">Oq Ko'ylak</SelectItem>
                          <SelectItem value="tunik">Tunik</SelectItem>
                          <SelectItem value="blazer">Blazer</SelectItem>
                          <SelectItem value="polo">Polo</SelectItem>
                          <SelectItem value="sviter">Sviter</SelectItem>
                          <SelectItem value="klassik">Klassik</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Ifoda</label>
                      <Select value={selectedExpression} onValueChange={setSelectedExpression}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tabassum">Tabassum</SelectItem>
                          <SelectItem value="jiddiy">Jiddiy</SelectItem>
                          <SelectItem value="ishonchli">Ishonchli</SelectItem>
                          <SelectItem value="do'stona">Do'stona</SelectItem>
                          <SelectItem value="professional">Professional</SelectItem>
                          <SelectItem value="xursand">Xursand</SelectItem>
                          <SelectItem value="tinch">Tinch</SelectItem>
                          <SelectItem value="energik">Energik</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Odamlar Soni</label>
                      <Select value={numberOfPeople} onValueChange={setNumberOfPeople}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 kishi</SelectItem>
                          <SelectItem value="2">2 kishi</SelectItem>
                          <SelectItem value="3">3 kishi</SelectItem>
                          <SelectItem value="4">4 kishi</SelectItem>
                          <SelectItem value="5">5 kishi</SelectItem>
                          <SelectItem value="6">6 kishi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Yosh</label>
                      <Select value={selectedAge} onValueChange={setSelectedAge}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="original">Asl</SelectItem>
                          <SelectItem value="18-25">18-25 yosh</SelectItem>
                          <SelectItem value="26-35">26-35 yosh</SelectItem>
                          <SelectItem value="36-45">36-45 yosh</SelectItem>
                          <SelectItem value="46-55">46-55 yosh</SelectItem>
                          <SelectItem value="56-65">56-65 yosh</SelectItem>
                          <SelectItem value="65+">65+ yosh</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-2">
                      <label className="text-sm font-medium mb-2 block">Sifat</label>
                      <Select value={selectedQuality} onValueChange={setSelectedQuality}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ultra">Ultra 4K</SelectItem>
                          <SelectItem value="yuqori">Yuqori Full HD</SelectItem>
                          <SelectItem value="orta">O'rta HD</SelectItem>
                          <SelectItem value="standart">Standart</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  >
                    {uploadedImage ? (
                      <div className="space-y-4">
                        <img
                          src={uploadedImage}
                          alt="Yuklangan rasm"
                          className="max-h-64 mx-auto rounded-lg object-contain"
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                          <Button variant="outline" size="sm" asChild>
                            <span>Boshqa rasm tanlash</span>
                          </Button>
                        </label>
                      </div>
                    ) : (
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <Upload className="w-12 h-12 mx-auto mb-4 text-primary" />
                        <p className="text-lg font-medium mb-2">Rasmni yuklang</p>
                        <p className="text-sm text-muted-foreground">
                          Rasmni bu yerga sudrab keling yoki bosing
                        </p>
                      </label>
                    )}
                    <input
                      id="file-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleInputChange}
                      className="hidden"
                    />
                  </div>

                  <Button
                    onClick={handleGenerate}
                    disabled={!uploadedImage || isGenerating}
                    className="w-full mt-4"
                    size="lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Yaratilmoqda...
                      </>
                    ) : (
                      'Professional Rasm Yaratish'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right: Results */}
            <div>
              <Card>
                <CardContent className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">Natijalar</h2>
                    {generatedImages.length > 1 && (
                      <Button onClick={handleDownloadAll} variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Barchasini Yuklab Olish
                      </Button>
                    )}
                  </div>

                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center py-20">
                      <Loader2 className="w-16 h-16 animate-spin text-primary mb-4" />
                      <p className="text-lg font-medium">AI rasm yaratmoqda...</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Bu bir necha soniya davom etishi mumkin
                      </p>
                    </div>
                  ) : generatedImages.length > 0 ? (
                    <div className="grid gap-4">
                      {generatedImages.map((img, idx) => (
                        <div key={idx} className="space-y-3">
                          <img
                            src={img}
                            alt={`Natija ${idx + 1}`}
                            className="w-full rounded-lg border"
                          />
                          <Button
                            onClick={() => handleDownload(img, idx)}
                            variant="outline"
                            className="w-full"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Rasm {idx + 1} ni Yuklab Olish
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <Upload className="w-12 h-12 text-primary" />
                      </div>
                      <p className="text-lg font-medium">Natija bu yerda ko'rinadi</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Rasmni yuklang va "Professional Rasm Yaratish" tugmasini bosing
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
