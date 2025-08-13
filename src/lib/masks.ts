export function onlyDigits(v: string) {
  return (v || '').replace(/\D+/g, '');
}

export function formatCNPJ(v: string) {
  const d = onlyDigits(v).slice(0, 14);
  // 00.000.000/0000-00
  const p1 = d.slice(0, 2);
  const p2 = d.slice(2, 5);
  const p3 = d.slice(5, 8);
  const p4 = d.slice(8, 12);
  const p5 = d.slice(12, 14);
  let out = p1;
  if (p2) out += '.' + p2;
  if (p3) out += '.' + p3;
  if (p4) out += '/' + p4;
  if (p5) out += '-' + p5;
  return out;
}

export function formatPhoneBR(v: string) {
  // aceita 10 ou 11 dígitos: (44) 99999-9999
  const d = onlyDigits(v).slice(0, 11);
  const ddd = d.slice(0, 2);
  const p1 = d.length > 10 ? d.slice(2, 7) : d.slice(2, 6);
  const p2 = d.length > 10 ? d.slice(7, 11) : d.slice(6, 10);
  let out = '';
  if (ddd) out += `(${ddd}) `;
  if (p1) out += p1;
  if (p2) out += '-' + p2;
  return out.trim();
}