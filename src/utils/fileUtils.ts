/**
 * creates an object to be added to the array using items from the header arr as key and those from the values arr as values
 * @param header the array containing all header names to be used as keys 
 * @param value the array containing all values to be used as keys 
 * @returns an object of header keys and values value 
 */
export function insertRow(headers : string[], values : string[]){
  const rowObject: Record<string, string> = {};
      headers.forEach((header, index) => {
        rowObject[header] = values[index] || "";
      });
      return rowObject;
}


/**
 * creates an object to be added to the array using items from the header arr as key and those from the values arr as values
 * @param row a comma separated string
 * @returns an array of strings representing columns of the comma separated values
 */
export function parseCSVRow(row :string) : string[] {
  const result = [];
  let inQuotes = false;
  let value = '';

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"' && row[i + 1] === '"') {
      value += '"';
      // next character is the end of the quotation mark, so skip it
      i++; 
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(value.trim());
      value = '';
    } else {
      value += char;
    }
  }
  result.push(value.trim());
  return result;
};


export function parseCsvFileToArray(file: File): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (!event.target) return reject(new Error('No event target'));
      const text = event.target.result as string;
      const rows = text.split(/\r?\n/).filter(row => row.trim() !== '');
      const headers = parseCSVRow(rows[0]);

      const parsedArr = rows.slice(1).map(row => {
        const values = parseCSVRow(row);
        return insertRow(headers, values);
      });
      resolve(parsedArr);
    }

    reader.onerror = () => {
      alert("Failed to read file!");
      reject(new Error('Failed to read file'));
    };
    reader.readAsText(file);
  });
}