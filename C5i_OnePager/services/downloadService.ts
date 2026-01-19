
import pptxgen from "pptxgenjs";
import { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle } from "docx";
import { ResumeProcessingResult } from "../types";

/**
 * Ensures strings are safe for XML and never null/undefined
 */
const safeStr = (str: any): string => {
  if (str === null || str === undefined) return "";
  return String(str).trim();
};

/**
 * Strips common resume metadata patterns to keep experience bullets pure action-driven.
 */
const cleanExperienceBullet = (text: string): string => {
  let cleaned = safeStr(text);
  cleaned = cleaned.replace(/\s?\(\d{4}\s?[-–—]\s?(\d{4}|present)\)/gi, "");
  cleaned = cleaned.replace(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{4}\s?[-–—]\s?/gi, "");
  return cleaned;
};

export const downloadPPT = (result: ResumeProcessingResult) => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9"; 

  const data = result.onePager;
  const slide = pres.addSlide();

  // --- COLORS ---
  const BRAND_PURPLE = "6B1FB1";
  const TEXT_WHITE = "FFFFFF";
  const HEADER_DARK = "2B2B2B";
  const TEXT_DARK = "1A1A1A";
  const SKILL_BG = "F5F5F5";
  const PURPLE_BULLET = "8B2FC9";

  // --- DIMENSIONS (EXACT PROPORTIONS) ---
  const slideW = 10;
  const slideH = 5.625;
  const headerH = 2.0;
  const purpleW = 4.2;
  const bodyH = slideH - headerH;
  const expW = 7.0;
  const skillW = slideW - expW;

  // --- BACKGROUND BLOCKS ---
  slide.addShape(pres.ShapeType.rect, { 
    x: 0, y: 0, w: purpleW, h: headerH, 
    fill: { color: BRAND_PURPLE } 
  });
  
  slide.addShape(pres.ShapeType.rect, { 
    x: purpleW, y: 0, w: slideW - purpleW, h: headerH, 
    fill: { color: HEADER_DARK } 
  });
  
  slide.addShape(pres.ShapeType.rect, { 
    x: 0, y: headerH, w: expW, h: bodyH, 
    fill: { color: TEXT_WHITE } 
  });
  
  slide.addShape(pres.ShapeType.rect, { 
    x: expW, y: headerH, w: skillW, h: bodyH, 
    fill: { color: SKILL_BG } 
  });

  // --- C5I LOGO WITH PROPER ICON ---
  // Add a simple geometric icon representation
  slide.addShape(pres.ShapeType.rect, { 
    x: 0.15, y: 0.18, w: 0.22, h: 0.22, 
    fill: { color: TEXT_WHITE },
    line: { color: TEXT_WHITE, width: 1 }
  });
  
  slide.addShape(pres.ShapeType.rect, { 
    x: 0.19, y: 0.22, w: 0.14, h: 0.14, 
    fill: { color: BRAND_PURPLE },
    line: { type: 'none' }
  });
  
  slide.addText("C5i", { 
    x: 0.42, y: 0.18, w: 0.6, h: 0.28, 
    fontSize: 18, bold: true, color: TEXT_WHITE, 
    fontFace: 'Arial Black', valign: 'middle'
  });
  
  // FIX: Removed invalid 'letterSpacing' property from TextPropsOptions
  slide.addText("HUMAN AI IMPACT", { 
    x: 0.15, y: 0.48, w: 1.2, h: 0.12, 
    fontSize: 5.5, color: TEXT_WHITE, 
    fontFace: 'Arial', bold: false
  });

  // --- NAME & TITLE ---
  slide.addText(safeStr(data.name), { 
    x: 0.15, y: 1.05, w: 2.5, h: 0.45, 
    fontSize: 22, bold: true, color: TEXT_WHITE, 
    fontFace: 'Arial', lineSpacing: 28
  });
  
  slide.addText(safeStr(data.jobTitle), { 
    x: 0.15, y: 1.58, w: 2.5, h: 0.28, 
    fontSize: 10, color: TEXT_WHITE, 
    fontFace: 'Arial'
  });

  // --- INITIALS BOX ---
  const initW = 0.95;
  const initX = purpleW - initW - 0.35;
  const initY = (headerH / 2) - (initW / 2) + 0.05;
  
  slide.addShape(pres.ShapeType.rect, { 
    x: initX, y: initY, w: initW, h: initW, 
    fill: { color: "1A1A1A" } 
  });
  
  const initials = safeStr(data.name).split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || "GK";
  slide.addText(initials, { 
    x: initX, y: initY, w: initW, h: initW, 
    fontSize: 30, bold: true, color: TEXT_WHITE, 
    align: 'center', valign: 'middle', 
    fontFace: 'Arial Black'
  });

  // --- ACADEMICS ---
  const acadX = purpleW + 0.18;
  const acadW = 1.95;
  
  slide.addText("Academics", { 
    x: acadX, y: 0.22, w: acadW, h: 0.24, 
    fontSize: 9.5, bold: true, color: TEXT_WHITE, 
    fontFace: 'Arial' 
  });
  
  let acadY = 0.52;
  (data.academics || []).slice(0, 3).forEach(item => {
    const lines = safeStr(item).split('\n');
    lines.forEach(line => {
      slide.addText(line, { 
        x: acadX, y: acadY, w: acadW, h: 0.32, 
        fontSize: 7, color: "DDDDDD", 
        fontFace: 'Arial', 
        valign: 'top'
      });
      acadY += 0.23;
    });
  });

  // --- PROFESSIONAL SUMMARY ---
  const summaryX = acadX + acadW + 0.12;
  const summaryW = slideW - purpleW - acadW - 0.45;
  
  slide.addText("Professional Summary", { 
    x: summaryX, y: 0.22, w: summaryW, h: 0.24, 
    fontSize: 9.5, bold: true, color: TEXT_WHITE, 
    fontFace: 'Arial' 
  });
  
  slide.addText(safeStr(data.summary), { 
    x: summaryX, y: 0.52, w: summaryW, h: headerH - 0.65, 
    fontSize: 7, color: "EEEEEE", 
    valign: 'top', fontFace: 'Arial', 
    align: 'left', lineSpacing: 12
  });

  // --- PROFESSIONAL EXPERIENCE ---
  slide.addText("Professional Experience:", { 
    x: 0.15, y: headerH + 0.13, w: 4, h: 0.28, 
    fontSize: 10.5, bold: true, color: BRAND_PURPLE, 
    fontFace: 'Arial' 
  });
  
  // Experience bullets with proper formatting
  let expY = headerH + 0.48;
  const expBullets = (data.experienceBullets || []);
  const lineHeight = 0.16;
  
  expBullets.forEach(bullet => {
    const cleanedBullet = cleanExperienceBullet(bullet);
    
    // Add purple triangle bullet
    slide.addText("▸", { 
      x: 0.15, y: expY, w: 0.13, h: lineHeight, 
      fontSize: 7.5, color: PURPLE_BULLET, 
      fontFace: 'Arial', valign: 'top'
    });
    
    // Add bullet text
    slide.addText(cleanedBullet, { 
      x: 0.30, y: expY, w: expW - 0.42, h: lineHeight * 3.5, 
      fontSize: 7, color: TEXT_DARK, 
      fontFace: 'Arial', valign: 'top', align: 'left', lineSpacing: 11
    });
    
    expY += lineHeight * 2.1;
  });

  // --- KEY SKILLS & FOCUS AREAS ---
  slide.addText("Key Skills & Focus Areas", { 
    x: expW + 0.15, y: headerH + 0.13, w: skillW - 0.3, h: 0.28, 
    fontSize: 9.5, bold: true, color: BRAND_PURPLE, 
    fontFace: 'Arial' 
  });
  
  let skillY = headerH + 0.48;
  (data.skillsCategorized || []).forEach((cat) => {
    // Purple triangle bullet
    slide.addText("▸", { 
      x: expW + 0.15, y: skillY, w: 0.11, h: 0.14, 
      fontSize: 6.5, color: PURPLE_BULLET, 
      fontFace: 'Arial', valign: 'top'
    });
    
    // Category and skills
    slide.addText([
      { text: `${safeStr(cat.category)}: `, options: { bold: true, color: "000000", fontSize: 7 } },
      { text: (cat.skills || []).join(", "), options: { bold: false, color: "333333", fontSize: 6.5 } }
    ], { 
      x: expW + 0.27, y: skillY, w: skillW - 0.42, h: 0.42, 
      fontFace: 'Arial', valign: 'top', lineSpacing: 10
    });
    skillY += 0.33;
  });

  // --- FOOTER ---
  const footerY = slideH - 0.23;
  slide.addText(`© 2025 C5i, All Rights Reserved.`, { 
    x: 0.15, y: footerY, w: 3, h: 0.18, 
    fontSize: 6.5, color: "999999", 
    fontFace: 'Arial' 
  });
  
  slide.addText(`1`, { 
    x: slideW - 0.38, y: footerY, w: 0.18, h: 0.18, 
    fontSize: 6.5, color: "999999", 
    fontFace: 'Arial', align: 'right' 
  });

  pres.writeFile({ fileName: `C5i_OnePager_${safeStr(data.name).replace(/[^a-z0-9]/gi, '_')}.pptx` });
};

export const downloadMaskedDOCX = async (result: ResumeProcessingResult) => {
  const { maskedContent } = result;
  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
      children: [
        new Paragraph({
          children: [new TextRun({ text: safeStr(maskedContent.name).toUpperCase(), bold: true, size: 32 })],
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
          children: [new TextRun({ text: safeStr(maskedContent.jobTitle).toUpperCase(), size: 22, color: "444444" })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 },
        }),
        new Paragraph({
          children: [new TextRun({ text: "CONFIDENTIAL CANDIDATE PROFILE | IDENTITY PRESERVED", italics: true, color: "666666", size: 18 })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        }),
        new Paragraph({
          children: [new TextRun({ text: "PROFESSIONAL SUMMARY", bold: true, size: 20, color: "2563eb" })],
          border: { bottom: { color: "2563eb", space: 1, style: BorderStyle.SINGLE, size: 6 } },
          spacing: { after: 150, before: 200 }
        }),
        new Paragraph({ text: safeStr(maskedContent.summary), alignment: AlignmentType.JUSTIFIED, spacing: { after: 300 } }),
        new Paragraph({
          children: [new TextRun({ text: "TECHNICAL SKILLS", bold: true, size: 20, color: "2563eb" })],
          border: { bottom: { color: "2563eb", space: 1, style: BorderStyle.SINGLE, size: 6 } },
          spacing: { after: 150, before: 200 }
        }),
        new Paragraph({ children: [new TextRun({ text: (maskedContent.skills || []).join(" • "), size: 18 })], spacing: { after: 300 } }),
        new Paragraph({
          children: [new TextRun({ text: "PROFESSIONAL EXPERIENCE (ANONYMIZED)", bold: true, size: 20, color: "2563eb" })],
          border: { bottom: { color: "2563eb", space: 1, style: BorderStyle.SINGLE, size: 6 } },
          spacing: { after: 150, before: 200 }
        }),
        ...(maskedContent.experience || []).flatMap(exp => [
          new Paragraph({
            children: [
              new TextRun({ text: safeStr(exp.role).toUpperCase(), bold: true, size: 18 }),
              new TextRun({ text: ` | ${safeStr(exp.companyType)}`, italics: true, color: "666666", size: 18 }),
            ],
            spacing: { before: 150, after: 80 }
          }),
          ...exp.highlights.map(h => new Paragraph({ text: safeStr(h), bullet: { level: 0 }, spacing: { after: 50 } }))
        ]),
        new Paragraph({
          children: [new TextRun({ text: "ACADEMICS", bold: true, size: 20, color: "2563eb" })],
          border: { bottom: { color: "2563eb", space: 1, style: BorderStyle.SINGLE, size: 6 } },
          spacing: { after: 150, before: 300 }
        }),
        ...(maskedContent.academics || []).map(acad => new Paragraph({ text: safeStr(acad), spacing: { after: 80 } })),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `MASKED_RESUME_${safeStr(maskedContent.name).replace(/\s+/g, '_')}.docx`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
