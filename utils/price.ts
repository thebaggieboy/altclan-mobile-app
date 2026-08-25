export const getProductPrice = (item: any): number => {
    if (!item) return 0;
    const totalAmount = Number(item.total_amount);
    if (!isNaN(totalAmount) && totalAmount !== 0) {
        return totalAmount;
    }
    const price = Number(item.price);
    return !isNaN(price) ? price : 0;
};
