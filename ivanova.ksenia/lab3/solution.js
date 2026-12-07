/**
 * Возвращает все пары чисел из массива, которые в сумме дают sum.
 *
 * Правила:
 * - каждый элемент массива используется в паре не более одного раза
 *   (пара строится из элементов с разными индексами);
 * - одинаковые по значениям пары не повторяются;
 * - числа в паре идут в том порядке, в котором встречаются в массиве;
 * - входной массив не изменяется.
 *
 * Пример: findPairsWithSum([1, 2, 3, 4, 5], 6) -> [[1, 5], [2, 4]].
 *
 * @param {number[]} arr Массив чисел.
 * @param {number} sum Искомая сумма.
 * @returns {number[][]} Массив пар.
 */
export function findPairsWithSum(arr, sum) {
  if (!Array.isArray(arr)) {
    throw new TypeError('Первый аргумент должен быть массивом');
  }

  const pairs = [];
  const usedPairs = new Set();

  for (let i = 0; i < arr.length; i += 1) {
    for (let j = i + 1; j < arr.length; j += 1) {
      if (arr[i] + arr[j] !== sum) {
        continue;
      }

      const key = `${Math.min(arr[i], arr[j])}|${Math.max(arr[i], arr[j])}`;

      if (!usedPairs.has(key)) {
        usedPairs.add(key);
        pairs.push([arr[i], arr[j]]);
      }
    }
  }

  return pairs;
}
