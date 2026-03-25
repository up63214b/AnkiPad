// CSVインポート/エクスポート処理

export interface CsvCardRow {
  front: string;
  back: string;
  memo?: string;
}

export interface CsvImportResult {
  imported: number;
  skipped: number;
  cards: CsvCardRow[];
}

// CSVテキストをパースしてカードデータの配列を返す
// フォーマット: 表面,裏面 or 表面,裏面,メモ（ヘッダー行なし）
export function parseCsv(text: string): CsvImportResult {
  const lines = text.split(/\r?\n/);
  const cards: CsvCardRow[] = [];
  let skipped = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    // 空行はスキップ
    if (!trimmed) {
      continue;
    }

    // カンマで分割（ダブルクォート内のカンマは考慮）
    const columns = parseCsvLine(trimmed);

    const front = columns[0]?.trim() ?? "";
    const back = columns[1]?.trim() ?? "";

    // 表面・裏面が空ならスキップ
    if (!front || !back) {
      skipped++;
      continue;
    }

    cards.push({
      front,
      back,
      memo: columns[2]?.trim() || undefined,
    });
  }

  return {
    imported: cards.length,
    skipped,
    cards,
  };
}

// CSV行をパース（ダブルクォート対応）
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (inQuotes) {
      if (char === '"') {
        // ダブルクォートのエスケープ（""）
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        result.push(current);
        current = "";
      } else {
        current += char;
      }
    }
  }
  result.push(current);
  return result;
}

// カードデータをCSV文字列に変換
export function exportToCsv(
  cards: { front: string; back: string; memo?: string | null; deckName?: string; nextReviewDate?: string; stage?: number }[]
): string {
  const header = "表面,裏面,メモ,デッキ名,次回復習日,ステージ";
  const rows = cards.map((card) => {
    return [
      escapeCsvField(card.front),
      escapeCsvField(card.back),
      escapeCsvField(card.memo ?? ""),
      escapeCsvField(card.deckName ?? ""),
      card.nextReviewDate ?? "",
      card.stage?.toString() ?? "",
    ].join(",");
  });

  return [header, ...rows].join("\n");
}

// CSVフィールドをエスケープ
function escapeCsvField(field: string): string {
  if (field.includes(",") || field.includes('"') || field.includes("\n")) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}
