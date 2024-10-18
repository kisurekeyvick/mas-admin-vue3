import { h } from '../element.js';

const isLight = window.matchMedia('(prefers-color-scheme:light)').matches;

class Test0 {
  constructor() {
    this.el = h('div', 'relative float-left w-1/2 align-middle')
      .attr({
        role: 'button',
        tabindex: 0,
        'aria-label': '代入0试算',
      })
      .html('代入0试算');
  }
}

class Test1 {
  constructor() {
    this.el = h('div', 'relative float-right w-1/2')
      .attr({
        role: 'button',
        tabindex: 0,
        'aria-label': '代入1试算',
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
      'relative m-1 box-border cursor-pointer touch-manipulation rounded text-center text-[13px] leading-[34px]',
    );
    this.change = () => {};

    this.test0 = new Test0();
    this.test1 = new Test1();

    this.test1.el.addClass(isLight ? 'text-[#70757a]' : 'dark:text-[#9aa0a6]');

    this.el.child(
      h(
        'div',
        'box-border overflow-hidden rounded border border-solid border-[#dadce0] bg-[#dadce0] text-[#202124] outline-0 dark:border-[#5f6368] dark:bg-[#5f6368] dark:text-[#e8eaed]',
      )
        .children(
          this.test0.el,
          h(
            'div',
            'absolute bottom-2.5 left-1/2 top-2.5 -translate-x-1/2 border-0 border-l border-solid border-l-[#70757a] dark:border-l-[#bdc1c6]',
          ),
          this.test1.el,
        )
        .on('click', () => {
          if (isLight) {
            this.test0.el.toggleClass('text-[#70757a]');
            this.test1.el.toggleClass('text-[#70757a]');
          } else {
            this.test0.el.toggleClass('dark:text-[#9aa0a6]');
            this.test1.el.toggleClass('dark:text-[#9aa0a6]');
          }
          this.change({ name: 'testVal' });
        }),
    );
  }
}

export default TestVal;
