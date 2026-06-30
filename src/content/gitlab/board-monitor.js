import { findAll, findFirst } from '../utils/dom.js';
import { matchesTargetColumn } from '../utils/text.js';

function getIssueCardKey(cardElement, issueLinkSelectors) {
  const issueLink = findFirst(cardElement, issueLinkSelectors);
  const href = issueLink?.getAttribute('href')?.trim();

  if (href) {
    return href;
  }

  const issueId = cardElement.getAttribute('data-issue-id') ?? cardElement.dataset.issueId;
  if (issueId) {
    return `issue:${issueId}`;
  }

  const issueReference = cardElement.textContent?.match(/#\d+/)?.[0];
  return issueReference ?? null;
}

function collectIssueCardKeys(cardListElement, selectors) {
  const cardKeys = new Set();

  findAll(cardListElement, selectors.card).forEach((cardElement) => {
    const cardKey = getIssueCardKey(cardElement, selectors.issueLink);

    if (cardKey) {
      cardKeys.add(cardKey);
    }
  });

  return cardKeys;
}

export function createBoardMonitor({ config, onCelebrate }) {
  const watchedColumns = new WeakMap();
  let boardScanTimerId = null;
  let boardObserver = null;

  function getColumnTitle(columnElement) {
    return findFirst(columnElement, config.selectors.title)?.textContent ?? '';
  }

  function getCardListElement(columnElement) {
    return findFirst(columnElement, config.selectors.cardList) ?? columnElement;
  }

  function syncColumn(columnElement) {
    const columnState = watchedColumns.get(columnElement);
    if (!columnState) {
      return;
    }

    const nextCardKeys = collectIssueCardKeys(columnState.cardListElement, config.selectors);
    const hasNewIssueCard = Array.from(nextCardKeys).some((cardKey) => !columnState.cardKeys.has(cardKey));

    columnState.cardKeys = nextCardKeys;

    if (hasNewIssueCard) {
      onCelebrate();
    }
  }

  function scheduleColumnSync(columnElement) {
    const columnState = watchedColumns.get(columnElement);
    if (!columnState) {
      return;
    }

    clearTimeout(columnState.syncTimerId);
    columnState.syncTimerId = setTimeout(() => {
      columnState.syncTimerId = null;
      syncColumn(columnElement);
    }, config.timings.columnSyncDebounceMs);
  }

  function watchColumn(columnElement) {
    if (watchedColumns.has(columnElement)) {
      return;
    }

    const columnTitle = getColumnTitle(columnElement);
    if (!matchesTargetColumn(columnTitle, config.targetColumnNames)) {
      return;
    }

    const cardListElement = getCardListElement(columnElement);
    const columnState = {
      cardKeys: collectIssueCardKeys(cardListElement, config.selectors),
      cardListElement,
      syncTimerId: null,
      observer: new MutationObserver(() => {
        scheduleColumnSync(columnElement);
      }),
    };

    columnState.observer.observe(cardListElement, { childList: true, subtree: true });
    watchedColumns.set(columnElement, columnState);
  }

  function scanBoard() {
    findAll(document, config.selectors.column).forEach(watchColumn);
  }

  function scheduleBoardScan() {
    clearTimeout(boardScanTimerId);
    boardScanTimerId = setTimeout(() => {
      boardScanTimerId = null;
      scanBoard();
    }, config.timings.boardScanDebounceMs);
  }

  function start() {
    if (!document.body) {
      window.addEventListener('DOMContentLoaded', start, { once: true });
      return;
    }

    scanBoard();

    boardObserver = new MutationObserver(() => {
      scheduleBoardScan();
    });

    boardObserver.observe(document.body, { childList: true, subtree: true });
  }

  return { start };
}
