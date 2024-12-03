import { h, Element } from './element.js';
// import IconHistory from './icon-history.js';

/** 表达式 */
const commonClass = `calc-view box-border min-h-[72px] rounded-lg border border-solid border-[#dadce0] pb-0 pl-2.5 pr-3.5 pt-2.5 dark:border-[#3c4043]`
// class Prev extends Element {
//   constructor() {
//     super('div', `relative ${commonClass} table overflow-hidden`);
//     const value = h(
//       'span',
//       'float-right mt-[3px] w-full whitespace-nowrap text-right',
//     );
//     this.child(
//       h(
//         'div',
//         'relative table CalRef-ExpressShowList h-5 w-full table-fixed text-[#70757a] transition duration-200 dark:text-[#969ba1]',
//       ).child(value),
//     );
//     this.value = value;
//   }
// }

class CalExpress extends Element {
  constructor() {
    super(
      'div',
      `relative ${commonClass} calExpress`
      // 'relative z-0 table h-8 w-full table-fixed align-bottom text-3xl leading-8 transition duration-200',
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

class CalResult extends Element {
  constructor() {
    super(
      'div',
      `relative ${commonClass} calResult`
      // 'relative z-0 table h-8 w-full table-fixed align-bottom text-3xl leading-8 transition duration-200',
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
      'm-auto cal-grid-two w-[98.5%]'
      //'m-auto grid-two calc-view box-border h-[72px] w-[98.5%] rounded-lg border border-solid border-[#dadce0] pb-0 pl-2.5 pr-3.5 pt-2.5 dark:border-[#3c4043]',
    );

    // this.iconHistory = new IconHistory();
    // this.prev = new Prev();
    this.calExpress = new CalExpress();
    this.calResult = new CalResult();
    // 移除掉历史计算结果功能
    this.children( this.calExpress.el, this.calResult.el);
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
    
    this.calExpress.value.html(list.join(''));
  }

  updateOutputOperation(value) {
    this.calExpress.value.html(value);
  }
  updateOutputResult(value, hasHistory, otherPayload) {
    const clearHistoryLog = otherPayload?.clearHistoryLog || false;
    if (clearHistoryLog) {
      this.calExpress.value.html(``);
      this.calResult.value.html(0);
    }

    // 先获取表达式，
    if (hasHistory && !clearHistoryLog) {
      // debugger
      // const current = this.current.value.html();
      
      /**
       * TODO:
       */
      // this.prev.value.html(`${current} =`);
    }
    //
    this.calResult.value.html(value);
  }
}

export default ContainerCalc;
