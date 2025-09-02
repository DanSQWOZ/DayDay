import React, { useState, useRef } from 'react';
import { ArrowLeft, Camera, X, Move } from 'lucide-react';
import { DayEntry } from '../App';

interface DayEditorProps {
  date: Date;
  entry?: DayEntry;
  onBack: () => void;
  onSave: (entry: DayEntry) => void;
  onDelete: (date: string) => void;
}

interface ImageItem {
  id: string;
  url: string;
  position: { x: number; y: number };
}

export function DayEditor({ date, entry, onBack, onSave, onDelete }: DayEditorProps) {
  const [content, setContent] = useState(entry?.content || '');
  const [images, setImages] = useState<ImageItem[]>(entry?.images || []);
  const [draggedImage, setDraggedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const dateStr = date.toISOString().split('T')[0];
  const formattedDate = date.toLocaleDateString('ru-RU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleSave = () => {
    const entryData: DayEntry = {
      id: entry?.id || Date.now().toString(),
      date: dateStr,
      content,
      images
    };
    onSave(entryData);
    onBack();
  };

  const handleDelete = () => {
    if (entry) {
      onDelete(dateStr);
      onBack();
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImage: ImageItem = {
          id: Date.now().toString(),
          url: e.target?.result as string,
          position: { x: Math.random() * 200, y: Math.random() * 200 }
        };
        setImages(prev => [...prev, newImage]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageDelete = (imageId: string) => {
    setImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleMouseDown = (imageId: string, event: React.MouseEvent) => {
    event.preventDefault();
    setDraggedImage(imageId);
  };

  const handleMouseMove = (event: React.MouseEvent | { clientX: number; clientY: number }) => {
    if (draggedImage && editorRef.current) {
      const rect = editorRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      
      setImages(prev => prev.map(img => 
        img.id === draggedImage 
          ? { ...img, position: { x: Math.max(0, Math.min(x - 50, rect.width - 100)), y: Math.max(0, Math.min(y - 50, rect.height - 100)) } }
          : img
      ));
    }
  };

  const handleMouseUp = () => {
    setDraggedImage(null);
  };

  const hasContent = content.trim() || images.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="text-base sm:text-xl font-semibold text-gray-900 capitalize truncate">
                  {formattedDate}
                </h1>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                title="Добавить фото"
              >
                <Camera className="w-5 h-5 text-gray-600" />
              </button>
              
              {hasContent && (
                <button
                  onClick={handleDelete}
                  className="px-2 sm:px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm sm:text-base"
                >
                  <span className="hidden sm:inline">Удалить</span>
                  <span className="sm:hidden">×</span>
                </button>
              )}
              
              <button
                onClick={handleSave}
                className="px-3 sm:px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm sm:text-base"
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div 
          ref={editorRef}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 min-h-[500px] sm:min-h-[600px] relative overflow-hidden"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchMove={(e) => {
            if (draggedImage) {
              const touch = e.touches[0];
              if (touch) {
                handleMouseMove({
                  clientX: touch.clientX,
                  clientY: touch.clientY
                } as any);
              }
            }
          }}
          onTouchEnd={handleMouseUp}
        >
          {/* Text Editor */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="✍️ Что нового?"
            className="editor-scroll w-full h-full min-h-[500px] sm:min-h-[600px] p-4 sm:p-6 bg-transparent border-none outline-none resize-none text-gray-900 text-base sm:text-lg leading-relaxed"
          />
          
          {/* Images */}
          {images.map((image) => (
            <div
              key={image.id}
              className={`absolute cursor-move group ${draggedImage === image.id ? 'image-dragging' : ''}`}
              style={{
                left: image.position.x,
                top: image.position.y,
                zIndex: draggedImage === image.id ? 50 : 10
              }}
              onMouseDown={(e) => handleMouseDown(image.id, e)}
              onTouchStart={(e) => {
                e.preventDefault();
                const touch = e.touches[0];
                if (touch) {
                  handleMouseDown(image.id, {
                    clientX: touch.clientX,
                    clientY: touch.clientY,
                    preventDefault: () => {}
                  } as any);
                }
              }}
            >
              <div className="relative">
                <img
                  src={image.url}
                  alt="Uploaded"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg shadow-md border-2 border-white"
                  draggable={false}
                />
                
                <button
                  onClick={() => handleImageDelete(image.id)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
                
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gray-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity">
                  <Move className="w-2 h-2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
    </div>
  );
}