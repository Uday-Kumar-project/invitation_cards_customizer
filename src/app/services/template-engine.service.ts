import { Injectable } from '@angular/core';
import { Canvas, Rect, IText, FabricImage } from 'fabric';

export interface TemplateLayer {
  id: string;
  type: 'text' | 'rect' | 'circle' | 'image';
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fill?: string;
  textAlign?: string;
  left: number;
  top: number;
  width?: number;
  height?: number;
  rx?: number;
  ry?: number;
  stroke?: string;
  strokeWidth?: number;
  selectable?: boolean;
}

export interface WeddingTemplate {
  id: string;
  name: string;
  category: 'Traditional' | 'Minimalist' | 'Floral';
  previewColor: string;
  backgroundColor: string;
  textColor: string;
  backgroundImage?: string;
  layers: TemplateLayer[];
}

@Injectable({
  providedIn: 'root'
})
export class TemplateEngineService {
  private templates: WeddingTemplate[] = [
    {
      id: 'royal-emerald',
      name: 'Royal Emerald Traditional',
      category: 'Traditional',
      previewColor: '#1A2E26',
      backgroundColor: '#1A2E26',
      textColor: '#D4AF37',
      layers: [
        {
          id: 'border_outer',
          type: 'rect',
          left: 40,
          top: 40,
          width: 1120,
          height: 1720,
          fill: 'transparent',
          stroke: '#D4AF37',
          strokeWidth: 8,
          selectable: false
        },
        {
          id: 'border_inner',
          type: 'rect',
          left: 60,
          top: 60,
          width: 1080,
          height: 1680,
          fill: 'transparent',
          stroke: '#D4AF37',
          strokeWidth: 2,
          selectable: false
        },
        {
          id: 'header_text',
          type: 'text',
          text: 'THE WEDDING OF',
          fontFamily: 'Montserrat',
          fontSize: 32,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 250,
          selectable: false
        },
        {
          id: 'brideName',
          type: 'text',
          text: 'Diana',
          fontFamily: 'Great Vibes',
          fontSize: 150,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 400,
          selectable: true
        },
        {
          id: 'ampersand',
          type: 'text',
          text: '&',
          fontFamily: 'Playfair Display',
          fontSize: 80,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 600,
          selectable: false
        },
        {
          id: 'groomName',
          type: 'text',
          text: 'Arthur',
          fontFamily: 'Great Vibes',
          fontSize: 150,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 730,
          selectable: true
        },
        {
          id: 'invitation_text',
          type: 'text',
          text: 'Request the pleasure of your company\nat the celebration of their marriage',
          fontFamily: 'Montserrat',
          fontSize: 24,
          fill: '#E5C158',
          textAlign: 'center',
          left: 600,
          top: 1000,
          selectable: false
        },
        {
          id: 'eventDate',
          type: 'text',
          text: 'SATURDAY, OCTOBER 24, 2026',
          fontFamily: 'Playfair Display',
          fontSize: 36,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 1180,
          selectable: true
        },
        {
          id: 'eventVenue',
          type: 'text',
          text: 'THE PALACE RESORT, SAN FRANCISCO, CA',
          fontFamily: 'Montserrat',
          fontSize: 24,
          fill: '#E5C158',
          textAlign: 'center',
          left: 600,
          top: 1350,
          selectable: true
        },
        {
          id: 'photoFrame',
          type: 'rect',
          left: 450,
          top: 1480,
          width: 300,
          height: 200,
          fill: '#2A453A',
          stroke: '#D4AF37',
          strokeWidth: 2,
          selectable: true
        }
      ]
    },
    {
      id: 'modern-gold',
      name: 'Modern Gold Minimalist',
      category: 'Minimalist',
      previewColor: '#FDFBF7',
      backgroundColor: '#FDFBF7',
      textColor: '#222222',
      layers: [
        {
          id: 'border_outer',
          type: 'rect',
          left: 80,
          top: 80,
          width: 1040,
          height: 1640,
          fill: 'transparent',
          stroke: '#222222',
          strokeWidth: 4,
          selectable: false
        },
        {
          id: 'header_text',
          type: 'text',
          text: 'JOIN US TO CELEBRATE',
          fontFamily: 'Montserrat',
          fontSize: 28,
          fill: '#666666',
          textAlign: 'center',
          left: 600,
          top: 250,
          selectable: false
        },
        {
          id: 'brideName',
          type: 'text',
          text: 'Sarah',
          fontFamily: 'Playfair Display',
          fontSize: 120,
          fill: '#1A2E26',
          textAlign: 'center',
          left: 600,
          top: 380,
          selectable: true
        },
        {
          id: 'ampersand',
          type: 'text',
          text: 'and',
          fontFamily: 'Great Vibes',
          fontSize: 80,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 540,
          selectable: false
        },
        {
          id: 'groomName',
          type: 'text',
          text: 'Thomas',
          fontFamily: 'Playfair Display',
          fontSize: 120,
          fill: '#1A2E26',
          textAlign: 'center',
          left: 600,
          top: 660,
          selectable: true
        },
        {
          id: 'divider',
          type: 'rect',
          left: 450,
          top: 850,
          width: 300,
          height: 4,
          fill: '#D4AF37',
          selectable: false
        },
        {
          id: 'invitation_text',
          type: 'text',
          text: 'TOGETHER WITH THEIR FAMILIES',
          fontFamily: 'Montserrat',
          fontSize: 22,
          fill: '#222222',
          textAlign: 'center',
          left: 600,
          top: 950,
          selectable: false
        },
        {
          id: 'eventDate',
          type: 'text',
          text: '12 . 09 . 2026 | 5:00 PM',
          fontFamily: 'Playfair Display',
          fontSize: 40,
          fill: '#222222',
          textAlign: 'center',
          left: 600,
          top: 1100,
          selectable: true
        },
        {
          id: 'eventVenue',
          type: 'text',
          text: 'THE BOTANICAL GLASS HOUSE\nNEW YORK, NY',
          fontFamily: 'Montserrat',
          fontSize: 26,
          fill: '#666666',
          textAlign: 'center',
          left: 600,
          top: 1280,
          selectable: true
        },
        {
          id: 'photoFrame',
          type: 'rect',
          left: 450,
          top: 1480,
          width: 300,
          height: 200,
          fill: '#E2DDD5',
          stroke: '#222222',
          strokeWidth: 2,
          selectable: true
        }
      ]
    },
    {
      id: 'floral-garden',
      name: 'Floral Romance Garden',
      category: 'Floral',
      previewColor: '#FDF7F8',
      backgroundColor: '#FDF7F8',
      textColor: '#1A2E26',
      layers: [
        {
          id: 'border_outer',
          type: 'rect',
          left: 50,
          top: 50,
          width: 1100,
          height: 1700,
          fill: 'transparent',
          stroke: '#2A453A',
          strokeWidth: 2,
          selectable: false
        },
        {
          id: 'header_text',
          type: 'text',
          text: '✿   W E L C O M E   T O   O U R   W E D D I N G   ✿',
          fontFamily: 'Montserrat',
          fontSize: 24,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 250,
          selectable: false
        },
        {
          id: 'brideName',
          type: 'text',
          text: 'Sophia',
          fontFamily: 'Great Vibes',
          fontSize: 160,
          fill: '#1A2E26',
          textAlign: 'center',
          left: 600,
          top: 360,
          selectable: true
        },
        {
          id: 'ampersand',
          type: 'text',
          text: 'shares her heart with',
          fontFamily: 'Montserrat',
          fontSize: 20,
          fill: '#666666',
          textAlign: 'center',
          left: 600,
          top: 560,
          selectable: false
        },
        {
          id: 'groomName',
          type: 'text',
          text: 'Julian',
          fontFamily: 'Great Vibes',
          fontSize: 160,
          fill: '#1A2E26',
          textAlign: 'center',
          left: 600,
          top: 660,
          selectable: true
        },
        {
          id: 'invitation_text',
          type: 'text',
          text: 'As we begin our lifetime journey together',
          fontFamily: 'Montserrat',
          fontSize: 22,
          fill: '#666666',
          textAlign: 'center',
          left: 600,
          top: 920,
          selectable: false
        },
        {
          id: 'eventDate',
          type: 'text',
          text: 'SUNDAY, NOVEMBER 15, 2026',
          fontFamily: 'Playfair Display',
          fontSize: 36,
          fill: '#D4AF37',
          textAlign: 'center',
          left: 600,
          top: 1080,
          selectable: true
        },
        {
          id: 'eventVenue',
          type: 'text',
          text: 'THE GARDEN PAVILION, CHICAGO, IL',
          fontFamily: 'Montserrat',
          fontSize: 26,
          fill: '#222222',
          textAlign: 'center',
          left: 600,
          top: 1250,
          selectable: true
        },
        {
          id: 'photoFrame',
          type: 'rect',
          left: 450,
          top: 1450,
          width: 300,
          height: 200,
          fill: '#E2DDD5',
          stroke: '#D4AF37',
          strokeWidth: 2,
          selectable: true
        }
      ]
    },
    {
      id: 'indian-traditional',
      name: 'Indian Traditional Red & Pink',
      category: 'Traditional',
      previewColor: '#FFF2EB',
      backgroundColor: '#FFF2EB',
      textColor: '#8A1C2E',
      backgroundImage: '/indian_wedding_bg.png',
      layers: [
        {
          id: 'header_text',
          type: 'text',
          text: 'cordially invite you to the wedding\nof their daughter',
          fontFamily: 'Montserrat',
          fontSize: 24,
          fill: '#8A1C2E',
          textAlign: 'center',
          left: 600,
          top: 360,
          selectable: false
        },
        {
          id: 'brideName',
          type: 'text',
          text: 'Aarti Singh',
          fontFamily: 'Great Vibes',
          fontSize: 130,
          fill: '#8A1C2E',
          textAlign: 'center',
          left: 600,
          top: 450,
          selectable: true
        },
        {
          id: 'ampersand',
          type: 'text',
          text: '&',
          fontFamily: 'Playfair Display',
          fontSize: 60,
          fill: '#8A1C2E',
          textAlign: 'center',
          left: 600,
          top: 600,
          selectable: false
        },
        {
          id: 'groomName',
          type: 'text',
          text: 'Rohit Verma',
          fontFamily: 'Great Vibes',
          fontSize: 130,
          fill: '#8A1C2E',
          textAlign: 'center',
          left: 600,
          top: 670,
          selectable: true
        },
        {
          id: 'eventDate',
          type: 'text',
          text: 'Friday 25 December 2026',
          fontFamily: 'Playfair Display',
          fontSize: 32,
          fill: '#8A1C2E',
          textAlign: 'center',
          left: 600,
          top: 860,
          selectable: true
        },
        {
          id: 'eventVenue',
          type: 'text',
          text: '123 Anywhere St., Any City, ST 12345',
          fontFamily: 'Montserrat',
          fontSize: 24,
          fill: '#8A1C2E',
          textAlign: 'center',
          left: 600,
          top: 940,
          selectable: true
        }
      ]
    },
    {
      id: 'modern-photo',
      name: 'Modern Photo Elegance',
      category: 'Minimalist',
      previewColor: '#000000',
      backgroundColor: '#000000',
      textColor: '#FFFFFF',
      backgroundImage: '/modern_photo_bg.png',
      layers: [
        {
          id: 'header_text',
          type: 'text',
          text: 'DEAR FAMILY AND FRIENDS',
          fontFamily: 'Montserrat',
          fontSize: 24,
          fill: '#C5A880',
          textAlign: 'center',
          left: 600,
          top: 960,
          selectable: false
        },
        {
          id: 'brideName',
          type: 'text',
          text: 'OLIVIA WILSON',
          fontFamily: 'Playfair Display',
          fontSize: 80,
          fill: '#FFFFFF',
          textAlign: 'center',
          left: 600,
          top: 1040,
          selectable: true
        },
        {
          id: 'ampersand',
          type: 'text',
          text: '&',
          fontFamily: 'Playfair Display',
          fontSize: 50,
          fill: '#FFFFFF',
          textAlign: 'center',
          left: 600,
          top: 1140,
          selectable: false
        },
        {
          id: 'groomName',
          type: 'text',
          text: 'MORGAN MAXWELL',
          fontFamily: 'Playfair Display',
          fontSize: 80,
          fill: '#FFFFFF',
          textAlign: 'center',
          left: 600,
          top: 1210,
          selectable: true
        },
        {
          id: 'invitation_text',
          type: 'text',
          text: 'INVITE YOU TO CELEBRATE\nTHEIR WEDDING',
          fontFamily: 'Montserrat',
          fontSize: 22,
          fill: '#A59D95',
          textAlign: 'center',
          left: 600,
          top: 1330,
          selectable: false
        },
        {
          id: 'eventDate',
          type: 'text',
          text: 'JANUARY 23RD | AT 5 PM',
          fontFamily: 'Montserrat',
          fontSize: 28,
          fill: '#FFFFFF',
          textAlign: 'center',
          left: 600,
          top: 1470,
          selectable: true
        },
        {
          id: 'eventVenue',
          type: 'text',
          text: '123 Anywhere St., Any City, ST 12345',
          fontFamily: 'Montserrat',
          fontSize: 22,
          fill: '#A59D95',
          textAlign: 'center',
          left: 600,
          top: 1570,
          selectable: true
        }
      ]
    }
  ];

  getTemplates(): WeddingTemplate[] {
    return this.templates;
  }

  getTemplateById(id: string): WeddingTemplate | undefined {
    return this.templates.find(t => t.id === id);
  }

  async renderMappableTemplate(canvas: Canvas, templateJson: WeddingTemplate): Promise<void> {
    canvas.clear();
    
    // Set canvas background color
    canvas.backgroundColor = templateJson.backgroundColor;

    // Load background image if present
    if (templateJson.backgroundImage) {
      await new Promise<void>((resolve) => {
        const imgElement = new Image();
        imgElement.onload = () => {
          const scaleX = 1200 / imgElement.width;
          const scaleY = 1800 / imgElement.height;
          const fabBg = new FabricImage(imgElement, {
            left: 0,
            top: 0,
            scaleX: scaleX,
            scaleY: scaleY,
            selectable: false,
            evented: false,
            originX: 'left',
            originY: 'top'
          });
          fabBg.set('id', 'canvasBackground');
          canvas.add(fabBg);
          canvas.sendObjectToBack(fabBg);
          resolve();
        };
        imgElement.src = templateJson.backgroundImage!;
      });
    }

    for (const layer of templateJson.layers) {
      let obj: any;
      
      if (layer.type === 'rect') {
        obj = new Rect({
          left: layer.left,
          top: layer.top,
          width: layer.width,
          height: layer.height,
          fill: layer.fill || 'transparent',
          stroke: layer.stroke,
          strokeWidth: layer.strokeWidth,
          rx: layer.rx || 0,
          ry: layer.ry || 0,
          selectable: layer.selectable ?? false,
          evented: layer.selectable ?? false,
          hasControls: layer.selectable ?? false,
          hasBorders: layer.selectable ?? false,
          originX: 'left',
          originY: 'top'
        });
        obj.set('id', layer.id);
      } else if (layer.type === 'text') {
        obj = new IText(layer.text || '', {
          left: layer.left,
          top: layer.top,
          fontFamily: layer.fontFamily || 'Inter',
          fontSize: layer.fontSize || 24,
          fill: layer.fill || '#222222',
          textAlign: (layer.textAlign || 'left') as any,
          originX: layer.textAlign === 'center' ? 'center' : 'left',
          originY: 'top',
          selectable: layer.selectable ?? true,
          evented: layer.selectable ?? true,
          hasControls: layer.selectable ?? true,
          hasBorders: layer.selectable ?? true,
          editable: layer.selectable ?? true,
        });
        obj.set('id', layer.id);
      }

      if (obj) {
        canvas.add(obj);
      }
    }
    
    canvas.renderAll();
  }

  patchFormData(canvas: Canvas, formData: { brideName: string; groomName: string; eventDate: string; eventVenue: string }): void {
    canvas.getObjects().forEach((obj: any) => {
      const layerId = obj.get('id');
      if (layerId && formData[layerId as keyof typeof formData] !== undefined) {
        const val = formData[layerId as keyof typeof formData];
        obj.set({ text: val });
      }
    });
    canvas.renderAll();
  }
}
