import React, { JSX, ReactNode } from 'react';
import { IconSelect } from '@/IconSelect';
import { IconType } from '@/types';
import { useStore } from '@/useStore';

type GridProps = { children: React.ReactNode };

export const Grid = function Table({ children }: GridProps): JSX.Element {
  return <div className="grid grid-cols-6 gap-y-2 gap-x-1">{children}</div>;
};

type LabelCellProps = { children: ReactNode };

export const LabelCell = function LabelCell({
  children,
}: LabelCellProps): JSX.Element {
  return (
    <div className="col-span-4 flex items-center text-base">{children}</div>
  );
};

type SectionCellProps = { children: ReactNode };

export const SectionCell = function SectionCell({
  children,
}: SectionCellProps): JSX.Element {
  return <div className="col-span-6">{children}</div>;
};

type SelectCellProps = { children: ReactNode };

export const SelectCell = function SelectCell({
  children,
}: SelectCellProps): JSX.Element {
  return <div className="col-span-2">{children}</div>;
};

type DeleteButtonCellProps = { children: ReactNode };

export const DeleteButtonCell = function DeleteButtonCell({
  children,
}: DeleteButtonCellProps): JSX.Element {
  return <div className="col-span-1 flex items-center">{children}</div>;
};

type InputCellProps = { children: ReactNode };

export const InputCell = function InputCell({
  children,
}: InputCellProps): JSX.Element {
  return <div className="col-span-3">{children}</div>;
};

function App() {
  const { store, set } = useStore();

  if (!store) return null;

  const onChangePartnerIcon = (type: IconType) => {
    set((store) => ({ ...store, partnerIcon: type }));
  };

  const onChangeDevIcon = (type: IconType) => {
    set((store) => ({ ...store, devIcon: type }));
  };

  const onChangeAdminDefaultIcon = (type: IconType) => {
    set((store) => ({ ...store, adminDefaultIcon: type }));
  };

  const onClickAdd = () => {
    set((store) => ({
      ...store,
      storeIcons: [
        ...store.storeIcons,
        { name: '', type: store.adminDefaultIcon },
      ],
    }));
  };

  const onChangeStoreNameFn =
    (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      set((store) => ({
        ...store,
        storeIcons: store.storeIcons.map((storeIcon, i) =>
          i === index ? { ...storeIcon, name: value } : storeIcon,
        ),
      }));
    };

  const onChangeStoreIconFn = (index: number) => (type: IconType) => {
    set((store) => ({
      ...store,
      storeIcons: store.storeIcons.map((storeIcon, i) =>
        i === index ? { ...storeIcon, type } : storeIcon,
      ),
    }));
  };

  const onClickDeleteFn = (index: number) => () => {
    set((store) => ({
      ...store,
      storeIcons: store.storeIcons.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="w-96 px-8 py-4">
      <Grid>
        <LabelCell>Shopify Partners</LabelCell>
        <SelectCell>
          <IconSelect
            label="Shopify Partners"
            value={store.partnerIcon}
            onChange={onChangePartnerIcon}
          />
        </SelectCell>
        <LabelCell>Shopify Dev</LabelCell>
        <SelectCell>
          <IconSelect
            label="Shopify Dev"
            value={store.devIcon}
            onChange={onChangeDevIcon}
          />
        </SelectCell>
        <LabelCell>Store Admin Default</LabelCell>
        <SelectCell>
          <IconSelect
            label="Store Admin Default"
            value={store.adminDefaultIcon}
            onChange={onChangeAdminDefaultIcon}
          />
        </SelectCell>
        <SectionCell>
          <div className="text-base">Stores</div>
          <div className="text-xs text-gray-500">
            The name in admin.shopify.com/store/<b>name</b>
          </div>
        </SectionCell>
        {store.storeIcons.map((storeIcon, index) => (
          <React.Fragment key={index}>
            <DeleteButtonCell>
              <button
                className="bg-rose-50 hover:bg-rose-100 text-black font-bold py-2 px-4 rounded focus-visible:outline-2"
                type="button"
                onClick={onClickDeleteFn(index)}
              >
                x
              </button>
            </DeleteButtonCell>
            <InputCell>
              <input
                className="bg-gray-200 appearance-none border-2 border-gray-200 rounded w-full py-2 px-4 text-gray-700 leading-tight focus:outline-hidden focus:bg-white focus:border-purple-500"
                placeholder="name"
                aria-label="Store name"
                value={storeIcon.name}
                onChange={onChangeStoreNameFn(index)}
              />
            </InputCell>
            <SelectCell>
              <IconSelect
                label={`Icon of ${storeIcon.name}`}
                value={storeIcon.type}
                onChange={onChangeStoreIconFn(index)}
              />
            </SelectCell>
          </React.Fragment>
        ))}
        <SectionCell>
          <button
            className="bg-blue-50 hover:bg-blue-100 text-black font-bold py-2 px-4 rounded focus-visible:outline-2"
            type="button"
            onClick={onClickAdd}
          >
            Add
          </button>
        </SectionCell>
      </Grid>
    </div>
  );
}

export default App;
