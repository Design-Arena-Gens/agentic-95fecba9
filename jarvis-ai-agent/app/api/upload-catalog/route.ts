import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

interface Product {
  [key: string]: string | number;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const data = new Uint8Array(buffer);

    let catalogData: Product[] = [];

    // Detect file type and parse accordingly
    if (file.name.endsWith('.json')) {
      const text = new TextDecoder().decode(data);
      catalogData = JSON.parse(text);
    } else if (file.name.endsWith('.csv')) {
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      catalogData = XLSX.utils.sheet_to_json(firstSheet);
    } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      catalogData = XLSX.utils.sheet_to_json(firstSheet);
    } else {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 });
    }

    return NextResponse.json({
      catalogData,
      message: 'File uploaded successfully'
    });

  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process file: ' + error.message },
      { status: 500 }
    );
  }
}
