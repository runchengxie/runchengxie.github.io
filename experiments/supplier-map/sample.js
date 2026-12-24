// Synthetic fixture: every company, item, source and validity mark is invented.
// Marks are ordinal positions, not dates. A null mark means "not stated".
export const sample = {
  synthetic: true,
  asOf: 3,
  companies: [
    { id: 'D', role: 'supplier', x: 52, y: 26 },
    { id: 'E', role: 'supplier', x: 160, y: 26 },
    { id: 'F', role: 'supplier', x: 268, y: 26 },
    { id: 'B', role: 'supplier', x: 106, y: 140 },
    { id: 'C', role: 'supplier', x: 214, y: 140 },
    { id: 'A', role: 'buyer', x: 160, y: 254 },
  ],
  relations: [
    { id: 'r1', supplier: 'B', buyer: 'A', item: 1, source: 'SYN-DOC-01', from: 0, to: 4 },
    { id: 'r2', supplier: 'C', buyer: 'A', item: 2, source: 'SYN-DOC-02', from: 1, to: null },
    { id: 'r3', supplier: 'D', buyer: 'B', item: 3, source: 'SYN-DOC-03', from: 0, to: 2 },
    { id: 'r4', supplier: 'E', buyer: 'B', item: 4, source: 'SYN-DOC-04', from: 2, to: 4 },
    { id: 'r5', supplier: 'E', buyer: 'C', item: 5, source: 'SYN-DOC-05', from: null, to: 4 },
    { id: 'r6', supplier: 'F', buyer: 'C', item: 6, source: 'SYN-DOC-06', from: 1, to: 3 },
  ],
};
