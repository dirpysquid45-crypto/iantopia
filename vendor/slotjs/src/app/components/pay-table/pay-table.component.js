import { SYMBOL_IMAGES, SYMBOLS_IANTOPIA } from '../../constants/symbols.constants';
import { multiplier } from '../../constants/paytable.constants';

const formatMultiple = (m) => (m > 0 ? `× ${ m.toFixed(m < 10 ? 2 : 1) }` : '—');

export class PayTable {

    // CSS classes:
    static C_BASE = 'pt__base';
    static C_ACTIVE = 'pt__base--activeC';
    static C_COLUMN = 'pt__c';

    // CSS selectors:
    static S_ROOT = '.pt__base';
    static S_HEADER = '.pt__header';
    static S_INITIALLY_ACTIVE_COLUMN = '.pt__header .pt__c2';

    // Elements:
    root = document.querySelector(PayTable.S_ROOT);

    // State:
    payMatrix = {};
    activeColumn = null;

    constructor(symbols) {
        const headerHTML = `
            <li class="pt__header">
                <div class="pt__rowContent">
                    <span class="pt__c1"></span>
                    <button class="pt__c2 pt__tab"><span class="pt__tabText">× 3</span></button>
                    <button class="pt__c3 pt__tab"><span class="pt__tabText">× 4</span></button>
                    <button class="pt__c4 pt__tab"><span class="pt__tabText">× 5</span></button>
                </div>
            </li>
        `;

        this.root.innerHTML = headerHTML + symbols.map((symbol) => {
            const pay3 = multiplier(symbol, 3);
            const pay4 = multiplier(symbol, 4);
            const pay5 = multiplier(symbol, 5);

            this.payMatrix[symbol] = [pay3, pay4, pay5];

            return `
                <li class="pt__row">
                    <div class="pt__rowContent">
                        <span class="pt__c1"><img class="pt__symbol" src="${ SYMBOL_IMAGES[symbol] }" alt="${ symbol }" /></span>
                        <span class="pt__c2">${ formatMultiple(pay3) }</span>
                        <span class="pt__c3">${ formatMultiple(pay4) }</span>
                        <span class="pt__c4">${ formatMultiple(pay5) }</span>
                    </div>
                </li>
            `;
        }).join('');

        this.activeColumn = this.root.querySelector(PayTable.S_INITIALLY_ACTIVE_COLUMN);

        this.root.querySelector(PayTable.S_HEADER).addEventListener('click', this.handleColumnClicked.bind(this));
    }

    handleColumnClicked({ target }) {
        const column = parseInt(target.className.replace(PayTable.C_COLUMN, ''), 10) || 0;

        if (column <= 1 || target === this.activeColumn) return;

        this.activeColumn = target;

        this.root.className = `${ PayTable.C_BASE } ${ PayTable.C_ACTIVE }${ column }`;

        document.activeElement.blur();
    }

}
