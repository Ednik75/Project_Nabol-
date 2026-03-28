import Tesseract from 'tesseract.js';

export interface OrdonnanceData {
  sphereOD?: number;
  cylindreOD?: number;
  axeOD?: number;
  sphereOG?: number;
  cylindreOG?: number;
  axeOG?: number;
  addition?: number;
  medecin?: string;
  rawText: string;
}

export const extractOrdonnanceData = async (imagePath: string): Promise<OrdonnanceData> => {
  const result = await Tesseract.recognize(imagePath, 'fra+eng', {
    logger: () => {},
  });

  const text = result.data.text;
  const data: OrdonnanceData = { rawText: text };

  // Extract sphere OD (oeil droit)
  const sphereODMatch = text.match(/(?:OD|Droit)[^\n]*?([+-]?\d+[.,]\d+)/i);
  if (sphereODMatch) data.sphereOD = parseFloat(sphereODMatch[1].replace(',', '.'));

  // Extract sphere OG (oeil gauche)
  const sphereOGMatch = text.match(/(?:OG|Gauche)[^\n]*?([+-]?\d+[.,]\d+)/i);
  if (sphereOGMatch) data.sphereOG = parseFloat(sphereOGMatch[1].replace(',', '.'));

  // Extract cylindre
  const cylindreODMatch = text.match(/(?:CYL|Cylindre)[^\n]*?OD[^\n]*?([+-]?\d+[.,]\d+)/i);
  if (cylindreODMatch) data.cylindreOD = parseFloat(cylindreODMatch[1].replace(',', '.'));

  // Extract axe
  const axeMatch = text.match(/(?:AXE|Axe)[^\n]*?(\d{1,3})°?/i);
  if (axeMatch) data.axeOD = parseInt(axeMatch[1]);

  // Extract addition
  const additionMatch = text.match(/(?:ADD|Addition)[^\n]*?([+-]?\d+[.,]\d+)/i);
  if (additionMatch) data.addition = parseFloat(additionMatch[1].replace(',', '.'));

  // Extract doctor name
  const medecinMatch = text.match(/(?:Dr\.?|Docteur)\s+([A-ZÉÈÊË][a-zéèêë]+(?:\s+[A-ZÉÈÊË][a-zéèêë]+)*)/);
  if (medecinMatch) data.medecin = medecinMatch[0];

  return data;
};
