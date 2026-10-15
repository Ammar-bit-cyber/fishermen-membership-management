const xlsx = require('xlsx');
const mongoose = require('mongoose');

const DB_URI = 'mongodb://localhost:27017/fishermen-membership';

const WORD_TO_NUM = {
  'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
  'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19,
  'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
  'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90
};

function parseNumber(val) {
  if (val === '' || val === '-' || val === null || val === undefined || val === true) return 0;
  if (typeof val === 'number') return val;
  const n = Number(val);
  if (!isNaN(n)) return n;
  const lower = String(val).trim().toLowerCase();
  return WORD_TO_NUM[lower] ?? 0;
}

function parseDate(val) {
  if (!val || val === '-' || val === '') return null;
  if (typeof val === 'number') {
    return new Date(Math.round((val - 25569) * 86400 * 1000));
  }
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

function cs(val) {
  if (val === '' || val === '-' || val === null || val === undefined || val === true) return '';
  return String(val).trim();
}

async function run() {
  const filePath = process.argv[2] || 'employees.xlsx';

  const wb = xlsx.readFile(filePath);
  const sheetName = 'Master File';
  const rows = xlsx.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });

  console.log(`Loaded ${rows.length} rows from ${sheetName}`);
  console.log('Columns:', Object.keys(rows[0]).join(', '));

  await mongoose.connect(DB_URI);
  const collection = mongoose.connection.db.collection('employees');

  const docs = rows.map(r => {
    let nomineeName = '';
    let nomineeRelationship = '';
    const nomineeCol = cs(r['Name of Nominee, Relationship']) || cs(r['Name of Nominee']);
    if (nomineeCol) {
      const parts = nomineeCol.split(',');
      nomineeName = parts[0].trim();
      if (parts[1]) nomineeRelationship = parts[1].trim();
    }

    return {
      nameOfMember: cs(r['Name of Member']) || cs(r.Name) || 'Unnamed',
      identityCardNo: cs(r['Identity Card No.']) || cs(r.CNIC) || cs(r.cnic) || '',
      newIdentityCardNo: cs(r['New Identity Card No.']) || '',
      oldNIC1: cs(r['Old NIC']) || cs(r['Old NIC1']) || '',
      cnic1: cs(r['CNIC1']) || '',
      nomineeName,
      nomineeRelationship,
      address: cs(r.Address) || '',
      completeAddress: cs(r['Complete Address']) || '',
      areaCode: cs(r['Area Code']) || '',
      areaWise: cs(r['Area Wise']) || '',
      membership: cs(r.Membership) || '',
      memberType: cs(r.TYPE) || cs(r.Type) || '',
      dateOfMembership: parseDate(r['Date of Membership']),
      dateOfRenewal: parseDate(r['Date of Renewal/ Purchase More Share']),
      boatNo: cs(r['Boat No']) || '',
      receiptNo: cs(r['Receipt No']) || '',
      amount: parseNumber(r.Amount),
      shares: cs(r.Shares) || '',
      noOfShares: parseNumber(r['No of Shares']) || parseNumber(r.Shares),
      shareCertificateNo: cs(r['Share Certificate No.']) || '',
      distinctiveNo: cs(r['Distinctive No.']) || '',
      totalShares: parseNumber(r['Total Shares']),
      bonusShares: cs(r['Bonus Shares in lieu of dividend']) || '',
      bonusSharesCertificateNo: cs(r['Bonus Shares Certificate No']) || '',
      bonusSharesDistinctiveNo: cs(r['Bonus Shares Distinctive No']) || '',
      remarks: cs(r.Remarks) || '',
      status: 'alive',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  const batchSize = 500;
  let totalInserted = 0;
  let totalErrors = 0;

  for (let i = 0; i < docs.length; i += batchSize) {
    const batch = docs.slice(i, i + batchSize);
    const batchNum = Math.floor(i / batchSize) + 1;
    try {
      const result = await collection.insertMany(batch, { ordered: false });
      totalInserted += result.insertedCount;
      console.log(`Batch ${batchNum}: ${result.insertedCount}/${batch.length} (total: ${totalInserted})`);
    } catch (e) {
      if (e.code === 11000 || (e.result && e.result.result)) {
        const inserted = e.result?.result?.n || 0;
        totalInserted += inserted;
        totalErrors += (batch.length - inserted);
        console.log(`Batch ${batchNum}: ${inserted}/${batch.length} (total: ${totalInserted}, ${batch.length - inserted} dupes)`);
      } else {
        console.error(`Batch ${batchNum} error:`, e.message);
        totalErrors += batch.length;
      }
    }
  }

  console.log(`\nDone! Inserted ${totalInserted} of ${docs.length} (${totalErrors} errors)`);
  mongoose.disconnect();
}

run().catch(e => {
  console.error(e);
  mongoose.disconnect();
  process.exit(1);
});
