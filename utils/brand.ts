export const isBrandProductMatch = (product: any, userOrBrand: any): boolean => {
    if (!product || !userOrBrand) return false;

    // Check ID matches (type-agnostic using String conversion)
    const targetIds = [
        userOrBrand.id,
        userOrBrand.brand_id,
        userOrBrand.user_id,
        userOrBrand.user?.id,
    ].filter(Boolean).map(id => String(id).trim());

    const pUser = product.user ? (typeof product.user === 'object' ? String(product.user.id) : String(product.user)) : '';
    const pBrand = product.brand ? (typeof product.brand === 'object' ? String(product.brand.id) : String(product.brand)) : '';
    const pBrandUser = product.brand_user ? (typeof product.brand_user === 'object' ? String(product.brand_user.id) : String(product.brand_user)) : '';

    if (targetIds.some(tid => tid && (tid === pUser || tid === pBrand || tid === pBrandUser))) {
        return true;
    }

    // Check Brand Name & Username matches (case-insensitive & substring match)
    const targetNames = [
        userOrBrand.brand_name,
        userOrBrand.username,
        userOrBrand.name,
        userOrBrand.email ? userOrBrand.email.split('@')[0] : '',
    ].filter(Boolean).map(n => String(n).toLowerCase().trim());

    const pBrandName = (product.brand_name || product.brand || '').toString().toLowerCase().trim();
    const pVendor = (product.vendor || product.brand_username || '').toString().toLowerCase().trim();

    if (pBrandName && targetNames.some(tn => tn && (pBrandName.includes(tn) || tn.includes(pBrandName)))) {
        return true;
    }

    if (pVendor && targetNames.some(tn => tn && (pVendor.includes(tn) || tn.includes(pVendor)))) {
        return true;
    }

    return false;
};
