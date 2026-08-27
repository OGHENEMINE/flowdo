import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import * as React from 'react';

export type TabItem<Value extends string = string> = {
  value: Value;
  /** Trigger content. Only rendered when showTabsList is true. */
  label: React.ReactNode;
  content: React.ReactNode;
  contentProps?: Omit<
    React.ComponentProps<typeof TabsContent>,
    'children' | 'value'
  >;
};

type ReusableTabsProps<Value extends string> = Omit<
  React.ComponentProps<typeof Tabs>,
  'children' | 'value' | 'defaultValue' | 'onValueChange'
> & {
  /** Tabs to render. Each entry's value/content drives a TabsContent panel. */
  tabs: readonly TabItem<Value>[];
  /** Tab selected when the query param is missing or invalid. */
  defaultValue: NoInfer<Value>;
  /** Search param name. Set this when a page renders more than one ReusableTabs. */
  paramName?: string;
  /**
   * Render the default TabsList/TabsTrigger row built from each tab's label.
   * Set to false when the page provides its own trigger UI (e.g. an icon
   * toggle) that reads/writes the same Radix tabs context via children.
   */
  showTabsList?: boolean;
  tabsListVariant?: 'default' | 'underline';
  children?: React.ReactNode;
};

export function ReusableTabs<Value extends string>({
  tabs,
  defaultValue,
  paramName = 'tab',
  showTabsList = true,
  tabsListVariant = 'default',
  children,
  ...props
}: ReusableTabsProps<Value>) {
  // parseAsStringLiteral wants a non-empty tuple; tabs is only known as an array.
  const values = tabs.map((tab) => tab.value) as unknown as readonly [
    Value,
    ...Value[],
  ];

  const [value, setValue] = useQueryState(
    paramName,
    parseAsStringLiteral(values).withDefault(defaultValue)
  );

  const isUnderline = tabsListVariant === 'underline';

  return (
    <Tabs
      {...props}
      value={value}
      onValueChange={(next) => setValue(next as Value)}
    >
      {showTabsList && (
        <TabsList
          className={cn(
            isUnderline &&
              // overflow-x-auto, not overflow-hidden: four triggers need about
              // 389px and a phone gives the row 343, so hidden silently cut the
              // last tab off with no way to reach it. Auto keeps the sliding
              // indicator inside the same scrollport, so it still tracks.
              'bg-card relative w-full justify-start overflow-x-auto overflow-y-hidden rounded-none border-b border-slate-200/70 dark:border-neutral-800'
          )}
        >
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className={cn(
                isUnderline &&
                  'data-[state=active]:text-primary! cursor-pointer border-none! bg-transparent! shadow-none!'
              )}
            >
              {tab.label}
            </TabsTrigger>
          ))}
          {isUnderline && (
            <span
              className="bg-primary pointer-events-none absolute bottom-0 left-0 h-0.5 transition-transform duration-300 ease-out"
              style={{
                width: `${100 / tabs.length}%`,
                transform: `translateX(${
                  Math.max(
                    0,
                    tabs.findIndex((tab) => tab.value === value)
                  ) * 100
                }%)`,
              }}
            />
          )}
        </TabsList>
      )}
      {children}
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} {...tab.contentProps}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
