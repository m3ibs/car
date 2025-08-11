export const carModels = {
  toyota: ['كامري', 'كورولا', 'هايلكس', 'لاند كروزر', 'ياريس', 'راف4'],
  nissan: ['باترول', 'سنترا', 'ألتيما', 'تيدا', 'جوك', 'كاشكاي'],
  honda: ['سيفيك', 'أكورد', 'سي آر في', 'سيتي', 'جاز', 'بايلوت'],
  ford: ['فيوجن', 'إكسبلورر', 'رينجر', 'إسكيب', 'فوكس', 'موستانج'],
  chevrolet: ['تاهو', 'كروز', 'كامارو', 'سيلفرادو', 'تريل بليزر', 'مالبيو'],
  hyundai: ['إلنترا', 'سوناتا', 'توسان', 'أكسنت', 'كريتا', 'سانتا في'],
  kia: ['سيراتو', 'أوبتيما', 'سورنتو', 'ريو', 'سبورتاج', 'كادينزا'],
  mercedes: ['C-Class', 'E-Class', 'S-Class', 'GLE', 'GLC', 'A-Class'],
  bmw: ['3 Series', '5 Series', '7 Series', 'X5', 'X3', 'X1']
};

export const priceRanges = {
  usd: [
    '$500-$1,000',
    '$1,000-$2,500', 
    '$2,500-$5,000',
    '$5,000-$10,000',
    '$10,000-$15,000',
    '$15,000-$25,000',
    '$25,000-$35,000',
    '$35,000-$50,000',
    '$50,000-$75,000',
    '$75,000-$100,000',
    '$100,000-$150,000',
    '$150,000-$250,000',
    '$250,000-$500,000',
    '$500,000-$1,000,000',
    '$1,000,000-$5,000,000'
  ],
  sdg: [
    '5M-10M SDG',
    '10M-25M SDG',
    '25M-50M SDG',
    '50M-75M SDG',
    '75M-100M SDG',
    '100M-150M SDG',
    '150M-200M SDG',
    '200M-250M SDG',
    '250M-300M SDG',
    '300M-350M SDG',
    '350M-400M SDG',
    '400M-450M SDG',
    '450M-500M SDG'
  ]
};

export function calculateCommission(priceRange: string): { price: number; commission: number; total: number; currency: string } {
  let price = 0;
  let currency = '';
  
  if (priceRange.includes('$')) {
    currency = 'USD';
    const match = priceRange.match(/\$(\d+(?:,\d+)*)/);
    if (match) {
      price = parseInt(match[1].replace(/,/g, ''));
    }
  } else if (priceRange.includes('SDG')) {
    currency = 'SDG';
    const match = priceRange.match(/(\d+)M/);
    if (match) {
      price = parseInt(match[1]) * 1000000;
    }
  }
  
  const commission = price * 0.05;
  const total = commission;
  
  return { price, commission, total, currency };
}

export function formatPrice(amount: number, currency: string): string {
  if (currency === 'USD') {
    return `$${amount.toLocaleString()}`;
  } else if (currency === 'SDG') {
    return `${(amount / 1000000).toFixed(1)}M SDG`;
  }
  return amount.toString();
}

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function generateYears(): number[] {
  const currentYear = getCurrentYear();
  const years = [];
  for (let year = currentYear; year >= 1950; year--) {
    years.push(year);
  }
  return years;
}
