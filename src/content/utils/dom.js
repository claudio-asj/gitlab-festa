export function findFirst(root, selectors) {
  for (const selector of selectors) {
    const element = root.querySelector(selector);

    if (element) {
      return element;
    }
  }

  return null;
}

export function findAll(root, selectors) {
  const elements = [];
  const seen = new Set();

  for (const selector of selectors) {
    root.querySelectorAll(selector).forEach((element) => {
      if (seen.has(element)) {
        return;
      }

      seen.add(element);
      elements.push(element);
    });
  }

  return elements;
}
