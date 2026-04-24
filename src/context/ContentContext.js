import React, { createContext, useContext, useReducer } from 'react';
import { mockContents } from '../data/mockData';

// Action类型定义
const ActionTypes = {
  ADD_CONTENT: 'ADD_CONTENT',
  UPDATE_CONTENT: 'UPDATE_CONTENT',
  DELETE_CONTENT: 'DELETE_CONTENT',
  UPDATE_STATUS: 'UPDATE_STATUS',
  ADD_LOG: 'ADD_LOG',
  DELETE_LOG: 'DELETE_LOG',
  UPDATE_LOG: 'UPDATE_LOG',
  TOGGLE_CHECK_IN: 'TOGGLE_CHECK_IN',
};

// 初始状态
const initialState = {
  contents: mockContents,
};

// Reducer函数
function contentReducer(state, action) {
  switch (action.type) {
    case ActionTypes.ADD_CONTENT: {
      const newContent = {
        ...action.payload,
        id: String(Date.now()),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        progress: 0,
        logs: [
          {
            id: `log_${Date.now()}`,
            time: new Date().toISOString(),
            action: '添加内容',
            detail: action.payload.addDetail || '手动添加',
          },
        ],
      };
      return {
        ...state,
        contents: [newContent, ...state.contents],
      };
    }

    case ActionTypes.UPDATE_CONTENT: {
      const { id, updates } = action.payload;
      return {
        ...state,
        contents: state.contents.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    }

    case ActionTypes.DELETE_CONTENT: {
      return {
        ...state,
        contents: state.contents.filter((item) => item.id !== action.payload),
      };
    }

    case ActionTypes.UPDATE_STATUS: {
      const { id, status } = action.payload;
      const statusActions = {
        learning: '开始学习',
        done: '标记完成',
        archived: '归档',
        unread: '标记未读',
      };
      return {
        ...state,
        contents: state.contents.map((item) => {
          if (item.id !== id) return item;
          const newLog = {
            id: `log_${Date.now()}`,
            time: new Date().toISOString(),
            action: statusActions[status] || '更新状态',
            detail: action.payload.detail || '',
          };
          return {
            ...item,
            status,
            updatedAt: new Date().toISOString(),
            logs: [...item.logs, newLog],
          };
        }),
      };
    }

    case ActionTypes.ADD_LOG: {
      const { id, log } = action.payload;
      return {
        ...state,
        contents: state.contents.map((item) => {
          if (item.id !== id) return item;
          const newLog = {
            id: `log_${Date.now()}`,
            time: new Date().toISOString(),
            ...log,
          };
          return {
            ...item,
            updatedAt: new Date().toISOString(),
            logs: [...item.logs, newLog],
          };
        }),
      };
    }

    case ActionTypes.DELETE_LOG: {
      const { id, logId } = action.payload;
      return {
        ...state,
        contents: state.contents.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            updatedAt: new Date().toISOString(),
            logs: item.logs.filter((log) => log.id !== logId),
          };
        }),
      };
    }

    case ActionTypes.UPDATE_LOG: {
      const { id, logId, detail } = action.payload;
      return {
        ...state,
        contents: state.contents.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            updatedAt: new Date().toISOString(),
            logs: item.logs.map((log) => {
              if (log.id !== logId) return log;
              return { ...log, detail };
            }),
          };
        }),
      };
    }

    case ActionTypes.TOGGLE_CHECK_IN: {
      const { id } = action.payload;
      return {
        ...state,
        contents: state.contents.map((item) => {
          if (item.id !== id) return item;
          // 检查今天是否已打卡
          const today = new Date().toDateString();
          const alreadyCheckedIn = (item.checkIns || []).some(
            (d) => new Date(d).toDateString() === today
          );
          const newCheckIns = alreadyCheckedIn
            ? (item.checkIns || []).filter(
                (d) => new Date(d).toDateString() !== today
              )
            : [...(item.checkIns || []), new Date().toISOString()];
          
          const newLog = {
            id: `log_${Date.now()}`,
            time: new Date().toISOString(),
            action: alreadyCheckedIn ? '取消打卡' : '今日已学习',
            detail: alreadyCheckedIn ? '取消今日打卡' : '今日学习打卡',
          };
          return {
            ...item,
            checkIns: newCheckIns,
            updatedAt: new Date().toISOString(),
            logs: [...item.logs, newLog],
          };
        }),
      };
    }

    default:
      return state;
  }
}

// 创建Context
const ContentContext = createContext(null);

// Provider组件
export function ContentProvider({ children }) {
  const [state, dispatch] = useReducer(contentReducer, initialState);

  return (
    <ContentContext.Provider value={{ state, dispatch }}>
      {children}
    </ContentContext.Provider>
  );
}

// 自定义Hook
export function useContent() {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent必须在ContentProvider内部使用');
  }
  return context;
}

export { ActionTypes };
export default ContentContext;
