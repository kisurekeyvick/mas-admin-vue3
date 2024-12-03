import { h, Element } from './element.js';
import IconHistory from './icon-history.js';

class Prev extends Element {
  constructor() {
    super('div', 'relative ml-10 table overflow-hidden');
    const value = h(
      'span',
      'float-right mt-[3px] w-full whitespace-nowrap text-right',
    );
    this.child(
      h(
        'div',
        'relative table CalRef-ExpressShowList h-5 w-full table-fixed text-[#70757a] transition duration-200 dark:text-[#969ba1]',
      ).child(value),
    );
    this.value = value;
  }
}

class Current extends Element {
  constructor() {
    super(
      'div',
      'relative z-0 table h-8 w-full table-fixed align-bottom text-3xl leading-8 transition duration-200',
    );
    const value = h(
      'span',
      'float-right select-text CalRef_Whitespace_Normal dark:text-[#e8eaed]',
    )
      .attr('id', 'cwos')
      .child('0');
    this.child(
      h('div', 'table-row outline-0')
        .attr('tabindex', 0)
        .child(
          h('div', 'table-cell w-full overflow-hidden align-middle').child(
            value,
          ),
        ),
    );
    this.value = value;
  }
}

class ContainerCalc extends Element {
  constructor() {
    super(
      'div',
      'm-auto calc-view box-border h-[72px] w-[98.5%] rounded-lg border border-solid border-[#dadce0] pb-0 pl-2.5 pr-3.5 pt-2.5 dark:border-[#3c4043]',
    );

    this.iconHistory = new IconHistory();
    this.prev = new Prev();
    this.current = new Current();
    // 移除掉历史计算结果功能
    this.children( this.prev.el, this.current.el);
  }

  updateOutputOperationInHtml(payload) {
    const { indicatorList, operationList } = payload;
    const list = operationList.map(item => {
      const index = indicatorList.findIndex(i => i.label === item);
      if (index > -1) {
        const indicatorItem = indicatorList[index];
        const { info } = indicatorItem;
        const { statusName, metricCode } = info?.info;
        if (statusName) {
          return `<span class="${statusName}">[${info?.info?.metricCode || '-无code-'}]</span>`;
        }

        return `<span class="${info['tag'] || 'indicator'}">[${info?.info?.metricCode || '-无code-'}]</span>`;
      } else {
        return item;
      }
    });
    
    this.current.value.html(list.join(''));
  }

  updateOutputOperation(value) {
    this.current.value.html(value);
  }
  updateOutputResult(value, hasHistory, otherPayload) {
    const clearHistoryLog = otherPayload?.clearHistoryLog || false;
    if (clearHistoryLog) {
      this.prev.value.html(``);
    }

    // 先获取表达式，
    if (hasHistory && !clearHistoryLog) {
      const current = this.current.value.html();
      this.prev.value.html(`${current} =`);
    }
    //
    this.current.value.html(value);
  }
}

export default ContainerCalc;

