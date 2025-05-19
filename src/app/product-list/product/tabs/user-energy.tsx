import React from 'react'
import BaseTab from './base-tab'
import { TabData } from '../page'

export default function UserEnergy(props: TabData<'productInfo'>) {
  return <BaseTab {...props} />
}