import React from 'react'
import {Tabs} from 'expo-router'
import CustomTabBar from '@/components/dashboard/CustomTabBar'
import RequireAuth from '@/components/RequireAuth'

const tabs = [
    {name: 'home', icon: 'home', title: 'Home'},
    {name: 'leaderboard', icon: 'emoji-events', title: 'Top 10'},
    {name: 'scores', icon: 'history', title: 'My Runs'},
    {name: 'profile', icon: 'person', title: 'Profile'}
]

export default function DashboardLayout() {
    return (
        <RequireAuth>
            <Tabs screenOptions={{headerShown: false, sceneStyle: {backgroundColor: '#12161F'}, animation: 'fade'}}
                  tabBar={props => <CustomTabBar {...props} tabs={tabs}/>}>
                {tabs.map(tab => (<Tabs.Screen key={tab.name} name={tab.name}/>))}
            </Tabs>
        </RequireAuth>
    )
}
