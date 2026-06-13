import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { ImageCropperComponent, ImageCroppedEvent } from 'ngx-image-cropper';
import * as WebFont from 'webfontloader';
import { Canvas, IText, FabricImage } from 'fabric';

import { TemplateEngineService, WeddingTemplate } from '../../services/template-engine.service';
import { MagicFormDialogComponent } from '../magic-form-dialog/magic-form-dialog.component';
import { AuthPaywallDialogComponent } from '../auth-paywall-dialog/auth-paywall-dialog.component';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [
    CommonModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSliderModule,
    MatButtonToggleModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    MatSlideToggleModule,
    FormsModule,
    ImageCropperComponent
  ],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss'
})
export class EditorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer') canvasContainer!: ElementRef;
  @ViewChild('freeformCanvas') freeformCanvas!: ElementRef<HTMLCanvasElement>;

  activeTemplate: WeddingTemplate | undefined;
  canvas!: Canvas;
  
  // Sidebar State Selection
  selectedTextObject: IText | null = null;
  selectedFontFamily = 'Playfair Display';
  selectedFontSize = 32;
  selectedTextAlign = 'center';
  selectedTextColor = '#000000';
  activeColorSelection = '';

  // Palette Swatches
  swatches = [
    '#1A2E26', // Deep Emerald Green
    '#D4AF37', // Gold
    '#FDFBF7', // Soft Off-White
    '#222222', // Charcoal
    '#E5C158', // Light Gold
    '#FAF6F0', // Roseate White
    '#E2DDD5', // Warm Beige
    '#2A453A', // Muted Emerald
    '#bf953f', // Dark Gold
    '#0D1914', // Very Dark Green
    '#666666', // Grey
    '#ffffff'  // White
  ];

  // Image Upload and Cropping State
  imageChangedEvent: any = null;
  croppedImageBase64 = '';

  // Background Customization State
  bgOpacity = 100;
  selectedBgImage = '';

  // Undo/Redo State
  historyStack: string[] = [];
  redoStack: string[] = [];
  isUndoingOrRedoing = false;
  isDesktop = true;
  activeMobileTab: string | null = null;
  hasUserPhoto = false;
  uploadedPhotos: any[] = [];
  selectedImageObject: any = null;
  imageScale = 100;
  roundCropper = false;
  cropMode: 'rect' | 'freeform' = 'rect';
  selectedImageFile: File | null = null;
  isDrawing = false;
  drawingPoints: { x: number; y: number }[] = [];
  originalFreeformImage: HTMLImageElement | null = null;
  isSegmenting = false;
  addAiOutline = false;
  aiOutlineColor = '#D4AF37';
  aiOutlineWidth = 12;

  // Active form data values
  currentFormData = {
    brideName: 'Diana',
    groomName: 'Arthur',
    eventDate: 'SATURDAY, OCTOBER 24, 2026',
    eventVenue: 'THE PALACE RESORT, SAN FRANCISCO, CA'
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private templateService: TemplateEngineService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.checkScreenSize();
    const templateId = this.route.snapshot.paramMap.get('templateId');
    if (templateId) {
      this.activeTemplate = this.templateService.getTemplateById(templateId);
    }
    
    if (!this.activeTemplate) {
      this.router.navigate(['/templates']);
    } else {
      // Set baseline values from template
      this.currentFormData.brideName = this.activeTemplate.layers.find(l => l.id === 'brideName')?.text || 'Bride';
      this.currentFormData.groomName = this.activeTemplate.layers.find(l => l.id === 'groomName')?.text || 'Groom';
      this.currentFormData.eventDate = this.activeTemplate.layers.find(l => l.id === 'eventDate')?.text || 'Event Date';
      this.currentFormData.eventVenue = this.activeTemplate.layers.find(l => l.id === 'eventVenue')?.text || 'Venue';
    }
  }

  async ngAfterViewInit(): Promise<void> {
    if (!this.activeTemplate) return;

    // Initialize fabric canvas with 1200x1800 aspect ratio coordinates
    this.canvas = new Canvas('weddingCanvas', {
      width: 1200,
      height: 1800
    });

    // Render design
    await this.templateService.renderMappableTemplate(this.canvas, this.activeTemplate);
    
    // Add history listener
    this.saveState();
    
    // Set up canvas object selection listeners
    this.canvas.on('selection:created', () => this.detectActiveObject());
    this.canvas.on('selection:updated', () => this.detectActiveObject());
    this.canvas.on('selection:cleared', () => this.detectActiveObject());
    this.canvas.on('object:modified', () => this.saveState());

    // Make canvas responsive
    setTimeout(() => {
      this.resizeCanvas();
      this.detectBackgroundSettings();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.canvas) {
      this.canvas.dispose();
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
    this.resizeCanvas();
  }

  checkScreenSize() {
    this.isDesktop = window.innerWidth > 768;
    if (this.isDesktop) {
      this.activeMobileTab = null;
    }
  }

  toggleMobileTab(tab: string) {
    if (this.activeMobileTab === tab) {
      this.activeMobileTab = null;
    } else {
      this.activeMobileTab = tab;
    }
    this.cdr.detectChanges();
  }

  closeMobileDrawer() {
    this.activeMobileTab = null;
    this.cdr.detectChanges();
  }

  getMobileTabTitle(): string {
    switch (this.activeMobileTab) {
      case 'typography': return 'Typography Settings';
      case 'colors': return 'Artwork Colors';
      case 'background': return 'Background Styling';
      case 'photos': return 'Image Tools';
      default: return 'Settings';
    }
  }

  resizeCanvas() {
    if (!this.canvas || !this.canvasContainer) return;
    
    const container = this.canvasContainer.nativeElement;
    const containerWidth = container.clientWidth - 48; // subtract padding
    const containerHeight = container.clientHeight - 48;
    
    const aspectRatio = 1200 / 1800;
    let w = containerWidth;
    let h = containerWidth / aspectRatio;
    
    if (h > containerHeight) {
      h = containerHeight;
      w = containerHeight * aspectRatio;
    }
    
    // Set css only size so resolution remains 1200x1800
    this.canvas.setDimensions({
      width: `${w}px`,
      height: `${h}px`
    }, { cssOnly: true });
  }

  goBack() {
    this.router.navigate(['/templates']);
  }

  // Active object listener
  detectActiveObject() {
    const activeObj = this.canvas.getActiveObject();
    
    // Reset selections
    this.selectedTextObject = null;
    this.selectedImageObject = null;

    if (activeObj) {
      const objId = activeObj.get('id');
      
      if (activeObj.type === 'text' || activeObj.type === 'i-text') {
        this.selectedTextObject = activeObj as IText;
        this.selectedFontFamily = this.selectedTextObject.fontFamily || 'Playfair Display';
        this.selectedFontSize = this.selectedTextObject.fontSize || 32;
        this.selectedTextAlign = this.selectedTextObject.textAlign || 'center';
        this.activeColorSelection = this.selectedTextObject.fill as string || '';
        this.selectedTextColor = this.selectedTextObject.fill as string || '#000000';
        if (!this.isDesktop) {
          this.activeMobileTab = 'typography';
        }
      } else if (objId === 'userPhoto' || (objId && objId.startsWith('userPhoto_')) || activeObj.type === 'image') {
        this.selectedImageObject = activeObj;
        this.imageScale = Math.round((activeObj.scaleX ?? 1) * 100);
        if (!this.isDesktop) {
          this.activeMobileTab = 'photos';
        }
      }
    } else {
      if (!this.isDesktop && (this.activeMobileTab === 'typography' || this.activeMobileTab === 'photos')) {
        this.activeMobileTab = null;
      }
    }

    // Sync overall photo presence check
    if (this.canvas) {
      const photos = this.canvas.getObjects().filter((obj: any) => {
        const id = obj.get('id') || '';
        return id === 'userPhoto' || id.startsWith('userPhoto_');
      });
      
      this.uploadedPhotos = photos.map((obj: any, index: number) => {
        return {
          id: obj.get('id'),
          name: `Photo ${index + 1}`,
          thumbnail: obj._element?.src || '',
          object: obj
        };
      });
      
      this.hasUserPhoto = this.uploadedPhotos.length > 0;
    } else {
      this.uploadedPhotos = [];
      this.hasUserPhoto = false;
    }

    this.detectBackgroundSettings();
    this.cdr.detectChanges();
  }

  detectBackgroundSettings() {
    if (!this.canvas) return;
    const bgImg = this.canvas.getObjects().find((obj: any) => obj.get('id') === 'canvasBackground');
    if (bgImg) {
      this.bgOpacity = Math.round((bgImg.opacity ?? 1) * 100);
      const bgSrc = (bgImg as any)._element?.src || '';
      this.selectedBgImage = bgSrc;
    } else {
      this.bgOpacity = 100;
      this.selectedBgImage = '';
    }
  }

  changeBgOpacity(value: number) {
    this.bgOpacity = value;
    if (!this.canvas) return;
    const bgImg = this.canvas.getObjects().find((obj: any) => obj.get('id') === 'canvasBackground');
    if (bgImg) {
      bgImg.set({ opacity: value / 100 });
      this.canvas.renderAll();
      this.saveState();
    }
  }

  changeBgImage(url: string) {
    this.selectedBgImage = url;
    if (!this.canvas) return;

    const oldBg = this.canvas.getObjects().find((obj: any) => obj.get('id') === 'canvasBackground');
    if (oldBg) {
      this.canvas.remove(oldBg);
    }

    if (!url) {
      this.canvas.renderAll();
      this.saveState();
      return;
    }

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
        originY: 'top',
        opacity: this.bgOpacity / 100
      });
      fabBg.set('id', 'canvasBackground');
      this.canvas.add(fabBg);
      this.canvas.sendObjectToBack(fabBg);
      this.canvas.renderAll();
      this.saveState();
      this.detectBackgroundSettings();
      this.cdr.detectChanges();
    };
    imgElement.src = url;
  }

  onBgFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Url = e.target?.result as string;
        this.changeBgImage(base64Url);
      };
      reader.readAsDataURL(file);
    }
  }

  removeBgImage() {
    this.changeBgImage('');
  }

  // Typography controls
  changeFontFamily(fontName: string) {
    if (!this.selectedTextObject) return;
    
    // Dynamically load font from google fonts if not loaded
    WebFont.load({
      google: {
        families: [fontName]
      },
      active: () => {
        if (this.selectedTextObject) {
          this.selectedTextObject.set({ fontFamily: fontName });
          this.canvas.renderAll();
          this.saveState();
        }
      }
    });
  }

  changeFontSize(size: number) {
    if (!this.selectedTextObject) return;
    this.selectedTextObject.set({ fontSize: size });
    this.canvas.renderAll();
    this.saveState();
  }

  changeTextAlign(alignment: string) {
    if (!this.selectedTextObject) return;
    
    this.selectedTextObject.set({ 
      textAlign: alignment,
      originX: alignment === 'center' ? 'center' : 'left'
    });
    
    // Adjust visual center position to align properly
    if (alignment === 'center') {
      this.selectedTextObject.set({ left: 600 });
    }
    
    this.canvas.renderAll();
    this.saveState();
  }

  // Artwork Colors control
  applyColorSwatch(color: string) {
    this.activeColorSelection = color;
    if (this.selectedTextObject) {
      this.selectedTextObject.set({ fill: color });
      this.selectedTextColor = color;
      this.canvas.renderAll();
      this.saveState();
    } else {
      // Set background color of canvas
      this.canvas.backgroundColor = color;
      this.canvas.renderAll();
      this.saveState();
    }
    this.cdr.detectChanges();
  }

  changeTextColor(event: any) {
    const color = event.target.value;
    this.selectedTextColor = color;
    if (this.selectedTextObject) {
      this.selectedTextObject.set({ fill: color });
      this.canvas.renderAll();
      this.saveState();
    }
    this.cdr.detectChanges();
  }

  // Image Upload and Cropping
  onFileSelected(event: any) {
    this.imageChangedEvent = event;
    const file = event.target.files?.[0];
    if (file) {
      this.selectedImageFile = file;
      if (this.cropMode === 'freeform') {
        setTimeout(() => this.loadImageToFreeformCanvas(file), 100);
      }
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    this.croppedImageBase64 = event.objectUrl || event.base64 || '';
  }

  cancelCrop() {
    this.imageChangedEvent = null;
    this.croppedImageBase64 = '';
    this.selectedImageFile = null;
    this.drawingPoints = [];
    this.originalFreeformImage = null;
  }

  applyCroppedImage() {
    if (!this.croppedImageBase64) return;

    // Retrieve position from placeholder rectangle 'photoFrame'
    const photoFrame = this.canvas.getObjects().find((obj: any) => obj.get('id') === 'photoFrame');
    
    // Count existing photos to calculate offset
    const existingPhotosCount = this.canvas.getObjects().filter((obj: any) => {
      const id = obj.get('id') || '';
      return id === 'userPhoto' || id.startsWith('userPhoto_');
    }).length;

    let left = photoFrame ? photoFrame.left : 450;
    let top = photoFrame ? photoFrame.top : 1450;
    const width = photoFrame ? photoFrame.width : 300;
    const height = photoFrame ? photoFrame.height : 200;

    if (existingPhotosCount > 0) {
      left += existingPhotosCount * 40;
      top += existingPhotosCount * 40;
      if (left + width > 1200) left = 100;
      if (top + height > 1800) top = 100;
    }

    const imgElement = new Image();
    imgElement.onload = () => {
      const fabImage = new FabricImage(imgElement, {
        left: left,
        top: top,
        selectable: true,
        hasControls: true,
        hasBorders: true,
        originX: 'left',
        originY: 'top'
      });

      // Fit to placeholder bounds
      fabImage.scaleToWidth(width);
      fabImage.scaleToHeight(height);
      
      const uniqueId = `userPhoto_${Date.now()}`;
      fabImage.set('id', uniqueId);

      // Hide placeholder frame
      if (photoFrame) {
        photoFrame.set({ opacity: 0, selectable: false });
      }

      this.canvas.add(fabImage);
      this.canvas.setActiveObject(fabImage);
      this.canvas.renderAll();
      this.saveState();

      // Reset crop view
      this.imageChangedEvent = null;
      this.croppedImageBase64 = '';
      this.detectActiveObject();
      this.cdr.detectChanges();
    };
    imgElement.src = this.croppedImageBase64;
  }

  changeImageScale(scalePercent: number) {
    this.imageScale = scalePercent;
    if (this.selectedImageObject) {
      this.selectedImageObject.set({
        scaleX: scalePercent / 100,
        scaleY: scalePercent / 100
      });
      this.canvas.renderAll();
      this.saveState();
    }
  }

  removeUserPhoto() {
    if (this.selectedImageObject) {
      this.removePhotoObject(this.selectedImageObject);
    } else {
      const userPhoto = this.canvas.getObjects().find((obj: any) => {
        const id = obj.get('id') || '';
        return id === 'userPhoto' || id.startsWith('userPhoto_');
      });
      if (userPhoto) {
        this.removePhotoObject(userPhoto);
      }
    }
  }

  removePhotoObject(photoObj: any) {
    if (!this.canvas || !photoObj) return;
    
    this.canvas.remove(photoObj);
    
    // If there are no photos left, restore placeholder photoFrame
    const remainingPhotos = this.canvas.getObjects().filter((obj: any) => {
      const id = obj.get('id') || '';
      return id === 'userPhoto' || id.startsWith('userPhoto_');
    });
    
    if (remainingPhotos.length === 0) {
      const photoFrame = this.canvas.getObjects().find((obj: any) => obj.get('id') === 'photoFrame');
      if (photoFrame) {
        photoFrame.set({ opacity: 1, selectable: true });
      }
    }
    
    if (this.selectedImageObject === photoObj) {
      this.selectedImageObject = null;
    }
    
    this.canvas.renderAll();
    this.saveState();
    this.detectActiveObject();
    this.cdr.detectChanges();
  }

  selectPhotoOnCanvas(photoObj: any) {
    if (!this.canvas || !photoObj) return;
    this.canvas.setActiveObject(photoObj);
    this.canvas.renderAll();
    this.detectActiveObject();
    this.cdr.detectChanges();
  }

  changeCropMode(mode: 'rect' | 'freeform') {
    this.cropMode = mode;
    this.croppedImageBase64 = '';
    this.drawingPoints = [];
    if (mode === 'freeform' && this.selectedImageFile) {
      setTimeout(() => this.loadImageToFreeformCanvas(this.selectedImageFile!), 100);
    }
    this.cdr.detectChanges();
  }

  loadImageToFreeformCanvas(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        if (!this.freeformCanvas) return;
        const canvas = this.freeformCanvas.nativeElement;
        const ctx = canvas.getContext('2d')!;
        
        // Scale view canvas to fit original image dimensions inside constraints (max width 340px)
        const maxW = 340;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        this.originalFreeformImage = img;
        this.cdr.detectChanges();
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  startDrawing(e: MouseEvent) {
    const canvas = this.freeformCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    this.isDrawing = true;
    this.drawingPoints = [{ x, y }];
    
    this.redrawFreeformCanvas();
    
    const ctx = canvas.getContext('2d')!;
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  draw(e: MouseEvent) {
    if (!this.isDrawing) return;
    const canvas = this.freeformCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    this.drawingPoints.push({ x, y });
    
    const ctx = canvas.getContext('2d')!;
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  startDrawingMobile(e: TouchEvent) {
    e.preventDefault();
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    const canvas = this.freeformCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    this.isDrawing = true;
    this.drawingPoints = [{ x, y }];
    
    this.redrawFreeformCanvas();
    
    const ctx = canvas.getContext('2d')!;
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  drawMobile(e: TouchEvent) {
    e.preventDefault();
    if (!this.isDrawing || e.touches.length === 0) return;
    const touch = e.touches[0];
    const canvas = this.freeformCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    this.drawingPoints.push({ x, y });
    
    const ctx = canvas.getContext('2d')!;
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  endDrawing() {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    
    const canvas = this.freeformCanvas.nativeElement;
    const ctx = canvas.getContext('2d')!;
    
    if (this.drawingPoints.length > 2) {
      const firstPoint = this.drawingPoints[0];
      ctx.lineTo(firstPoint.x, firstPoint.y);
      ctx.stroke();
      this.extractFreeformCrop();
    }
  }

  redrawFreeformCanvas() {
    if (!this.originalFreeformImage || !this.freeformCanvas) return;
    const canvas = this.freeformCanvas.nativeElement;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(this.originalFreeformImage, 0, 0, canvas.width, canvas.height);
  }

  generateOutlinedCroppedImage(imgElement: HTMLImageElement, maskCanvas: HTMLCanvasElement): string {
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = imgElement.width;
    finalCanvas.height = imgElement.height;
    const fCtx = finalCanvas.getContext('2d')!;

    // 1. Create a masked image canvas
    const maskedCanvas = document.createElement('canvas');
    maskedCanvas.width = imgElement.width;
    maskedCanvas.height = imgElement.height;
    const mCtx = maskedCanvas.getContext('2d')!;
    mCtx.drawImage(maskCanvas, 0, 0);
    mCtx.globalCompositeOperation = 'source-in';
    mCtx.drawImage(imgElement, 0, 0);

    if (this.addAiOutline) {
      // 2. Create a solid outline color canvas of the mask
      const outlineCanvas = document.createElement('canvas');
      outlineCanvas.width = imgElement.width;
      outlineCanvas.height = imgElement.height;
      const oCtx = outlineCanvas.getContext('2d')!;
      oCtx.drawImage(maskCanvas, 0, 0);
      oCtx.globalCompositeOperation = 'source-in';
      oCtx.fillStyle = this.aiOutlineColor;
      oCtx.fillRect(0, 0, outlineCanvas.width, outlineCanvas.height);

      // 3. Draw outline offset steps
      const d = this.aiOutlineWidth;
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const angle = (i * 360) / steps;
        const rad = (angle * Math.PI) / 180;
        const dx = Math.cos(rad) * d;
        const dy = Math.sin(rad) * d;
        fCtx.drawImage(outlineCanvas, dx, dy);
      }
    }

    // 4. Draw the masked original image on top
    fCtx.drawImage(maskedCanvas, 0, 0);

    return finalCanvas.toDataURL('image/png');
  }

  extractFreeformCrop() {
    if (!this.originalFreeformImage || this.drawingPoints.length < 3) return;
    
    const sourceCanvas = this.freeformCanvas.nativeElement;
    const pureMaskCanvas = document.createElement('canvas');
    pureMaskCanvas.width = this.originalFreeformImage.width;
    pureMaskCanvas.height = this.originalFreeformImage.height;
    const pmCtx = pureMaskCanvas.getContext('2d')!;
    
    const scaleX = this.originalFreeformImage.width / sourceCanvas.width;
    const scaleY = this.originalFreeformImage.height / sourceCanvas.height;
    
    pmCtx.beginPath();
    const firstPoint = this.drawingPoints[0];
    pmCtx.moveTo(firstPoint.x * scaleX, firstPoint.y * scaleY);
    for (let i = 1; i < this.drawingPoints.length; i++) {
      pmCtx.lineTo(this.drawingPoints[i].x * scaleX, this.drawingPoints[i].y * scaleY);
    }
    pmCtx.closePath();
    
    pmCtx.fillStyle = '#000000';
    pmCtx.fill();
    
    this.croppedImageBase64 = this.generateOutlinedCroppedImage(this.originalFreeformImage, pureMaskCanvas);
  }

  loadMediaPipeScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as any).SelfieSegmentation) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/selfie_segmentation.js';
      script.onload = () => resolve();
      script.onerror = (err) => reject(err);
      document.head.appendChild(script);
    });
  }

  async extractHumanAI() {
    if (!this.selectedImageFile) return;
    this.isSegmenting = true;
    this.cdr.detectChanges();
    
    try {
      await this.loadMediaPipeScript();
      
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = async () => {
        const SelfieSegmentationClass = (window as any).SelfieSegmentation;
        const selfieSegmentation = new SelfieSegmentationClass({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`
        });
        
        selfieSegmentation.setOptions({
          modelSelection: 1
        });
        
        selfieSegmentation.onResults((results: any) => {
          const maskCanvas = document.createElement('canvas');
          maskCanvas.width = img.width;
          maskCanvas.height = img.height;
          const mCtx = maskCanvas.getContext('2d')!;
          mCtx.drawImage(results.segmentationMask, 0, 0, maskCanvas.width, maskCanvas.height);

          this.croppedImageBase64 = this.generateOutlinedCroppedImage(img, maskCanvas);
          this.isSegmenting = false;
          
          selfieSegmentation.close();
          
          this.applyCroppedImage();
          this.cdr.detectChanges();
        });
        
        await selfieSegmentation.send({ image: img });
      };
      
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(this.selectedImageFile);
      
    } catch (err) {
      console.error('AI Segmentation failed:', err);
      alert('AI Background removal failed to load. Please make sure you are connected to the internet.');
      this.isSegmenting = false;
      this.cdr.detectChanges();
    }
  }

  // Magic Form Overlay
  openMagicForm() {
    const dialogRef = this.dialog.open(MagicFormDialogComponent, {
      width: '500px',
      data: { ...this.currentFormData },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.currentFormData = result;
        this.templateService.patchFormData(this.canvas, result);
        this.saveState();
      }
    });
  }

  // Paywall checkout trigger
  onSaveDownload() {
    this.dialog.open(AuthPaywallDialogComponent, {
      width: '800px',
      data: {
        template: this.activeTemplate,
        formData: this.currentFormData
      }
    });
  }

  // Undo/Redo Engine History
  saveState() {
    if (this.isUndoingOrRedoing) return;
    
    const state = JSON.stringify(
      (this.canvas as any).toJSON(['id', 'selectable', 'evented', 'hasControls', 'hasBorders', 'editable', 'opacity'])
    );
    this.historyStack.push(state);
    this.redoStack = []; // Reset redo
  }

  undo() {
    if (this.historyStack.length <= 1) return;
    
    this.isUndoingOrRedoing = true;
    const current = this.historyStack.pop()!;
    this.redoStack.push(current);

    const previous = this.historyStack[this.historyStack.length - 1];
    this.loadCanvasState(previous);
  }

  redo() {
    if (this.redoStack.length === 0) return;

    this.isUndoingOrRedoing = true;
    const next = this.redoStack.pop()!;
    this.historyStack.push(next);
    this.loadCanvasState(next);
  }

  async loadCanvasState(stateStr: string) {
    await this.canvas.loadFromJSON(stateStr);
    this.canvas.renderAll();
    this.isUndoingOrRedoing = false;
    this.detectActiveObject();
    this.detectBackgroundSettings();
  }
}
