import { h } from '../element.js';

const isLight = window.matchMedia('(prefers-color-scheme:light)').matches;

const btnNameEnum = {
  leftBtn: 'leftBtn',
  rightBtn: 'rightBtn',
  CalRefMockNumActive: 'CalRef_MockNum_Active',
  CalRefMockNumUnActive: 'CalRef_MockNum_UnActive',
  CalRefWHIETDIVIDER: 'CalRef_WhiteDivider'
};

const commonClass = 'rounded text-[#202124] outline-0 bg-[#dadce0] border border-solid border-[#dadce0] dark:border-[#5f6368] dark:bg-[#5f6368] dark:text-[#e8eaed]'

class Test0 {
  constructor() {
    this.el = h('div', `relative marginBotton20 ${commonClass} align-middle ${btnNameEnum.leftBtn}`)
      .attr({
        role: 'button',
        tabindex: 0,
        'aria-label': '代入0试算',
        'test-value': '0'
      })
      .html('代入0试算');
  }
}

class Test1 {
  constructor() {
    this.el = h('div', `relative ${commonClass} ${btnNameEnum.rightBtn}`)
      .attr({
        role: 'button',
        tabindex: 0,
        'aria-label': '代入1试算',
        'test-value': '1'
      })
      .html('代入1试算');
  }
}

class TestVal {
  constructor() {
    this.name = 'testVal';
    this.ariaLabel = '选择代入试算的值';
    this.el = h(
      'div',
      'relative m-1 box-border cursor-pointer touch-manipulation rounded text-center text-[13px] leading-[80px]',
    );
    this.change = () => {};

    this.test0 = new Test0();
    this.test1 = new Test1();

    // this.test1.el.addClass(isLight ? 'text-[#70757a]' : 'dark:text-[#9aa0a6]');

    this.el.child(
      h(
        'div',
        'box-border overflow-hidden  ',
        // 'box-border overflow-hidden rounded border border-solid border-[#dadce0] bg-[#dadce0] text-[#202124] outline-0 dark:border-[#5f6368] dark:bg-[#5f6368] dark:text-[#e8eaed]',
      )
        .children(
          this.test0.el,
          this.test1.el,
        )
        .on('click', (event) => {
          const testValue = event.target.getAttribute('test-value') || '0'
          const classList = Array.from(event.target.classList);
          if (classList.includes(btnNameEnum.leftBtn)) {
            this.test0.el.addClass(btnNameEnum.CalRefMockNumActive);
            this.test1.el.removeClass(btnNameEnum.CalRefMockNumActive);
          } else {
            this.test1.el.addClass(btnNameEnum.CalRefMockNumActive);
            this.test0.el.removeClass(btnNameEnum.CalRefMockNumActive);
          }


          // debugger
          // if (isLight) {
          //   this.test0.el.toggleClass('CalRef_MockNum_Active');
          //   this.test1.el.toggleClass('CalRef_MockNum_Active');
          //   this.test0.el.toggleClass('text-[#70757a]');
          //   this.test1.el.toggleClass('text-[#70757a]');
          // } else {
          //   this.test0.el.toggleClass('CalRef_MockNum_UnActive');
          //   this.test1.el.toggleClass('CalRef_MockNum_UnActive');
          //   this.test0.el.toggleClass('dark:text-[#9aa0a6]');
          //   this.test1.el.toggleClass('dark:text-[#9aa0a6]');
          // }
          this.change({ name: 'testValV2', testValue: Number(testValue) });
        }),
    );
  }
}

export default TestVal;
