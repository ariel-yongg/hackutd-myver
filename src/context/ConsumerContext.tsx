import { createContext, useContext, useState, useEffect } from "react"
import type { ReactNode } from "react"
import {
  getConsumerByEmail,
  addConsumer,
  type Consumer,
} from "@/data/consumerDatabase"

interface ConsumerContextType {
  consumer: Consumer | null
  consumerId: number | null
  setConsumer: (consumer: Consumer | null) => void
  login: (email: string, name: string) => Consumer
  logout: () => void
}

const ConsumerContext = createContext<ConsumerContextType | undefined>(undefined)

export function ConsumerProvider({ children }: { children: ReactNode }) {
  const [consumer, setConsumerState] = useState<Consumer | null>(null)

  // Load consumer from localStorage on mount
  useEffect(() => {
    const storedEmail = localStorage.getItem("consumerEmail")
    if (storedEmail) {
      const foundConsumer = getConsumerByEmail(storedEmail)
      if (foundConsumer) {
        setConsumerState(foundConsumer)
      }
    }
  }, [])

  const setConsumer = (newConsumer: Consumer | null) => {
    setConsumerState(newConsumer)
    if (newConsumer) {
      localStorage.setItem("consumerEmail", newConsumer.email)
    } else {
      localStorage.removeItem("consumerEmail")
    }
  }

  const login = (email: string, name: string): Consumer => {
    let foundConsumer = getConsumerByEmail(email)
    
    if (!foundConsumer) {
      // Create new consumer if doesn't exist
      foundConsumer = addConsumer({
        name,
        email,
        connectedVendors: [],
      })
    }
    
    setConsumer(foundConsumer)
    return foundConsumer
  }

  const logout = () => {
    setConsumer(null)
  }

  return (
    <ConsumerContext.Provider
      value={{
        consumer,
        consumerId: consumer?.id ?? null,
        setConsumer,
        login,
        logout,
      }}
    >
      {children}
    </ConsumerContext.Provider>
  )
}

export function useConsumer() {
  const context = useContext(ConsumerContext)
  if (context === undefined) {
    throw new Error("useConsumer must be used within a ConsumerProvider")
  }
  return context
}


