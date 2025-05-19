import React from 'react'
import BaseTab from './base-tab'
import { TabData } from '../page'

export default function ProductInfo(props: TabData<'productInfo'>) {
  return <BaseTab {...props} />
}