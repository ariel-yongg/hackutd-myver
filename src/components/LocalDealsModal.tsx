import { useState, useEffect } from "react"
import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { ExternalLink, Loader2, Phone, Mail, MapPin } from "lucide-react"
import { getDealershipsFromVinAndConnect } from "@/services/vinDealershipService"
import type { Dealership } from "@/data/dealershipDatabase"
import { useConsumer } from "@/context/ConsumerContext"

interface LocalDealsModalProps {
  isOpen: boolean
  onClose: () => void
  carName: string
  year: number
  vin?: string
}

export function LocalDealsModal({
  isOpen,
  onClose,
  carName,
  year,
  vin,
}: LocalDealsModalProps) {
  const { consumerId } = useConsumer()
  const [dealerships, setDealerships] = useState<Dealership[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && vin && consumerId) {
      setLoading(true)
      setError(null)
      
      getDealershipsFromVinAndConnect(vin, consumerId)
        .then((deals) => {
          setDealerships(deals)
          setLoading(false)
        })
        .catch((err) => {
          console.error("Error fetching dealerships:", err)
          setError("Failed to load dealership information. Please try again.")
          setLoading(false)
        })
    } else if (isOpen && !vin) {
      setError("VIN is required to find dealerships. Please add a VIN to this vehicle.")
      setLoading(false)
    } else if (isOpen && !consumerId) {
      setError("Please log in to view dealership information.")
      setLoading(false)
    }
  }, [isOpen, vin, consumerId])

  const formatDistance = (distance?: number) => {
    if (!distance) return "Distance unknown"
    return `${distance.toFixed(1)} mi away`
  }

  const formatPhone = (phone: string) => {
    return phone.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3")
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Local Deals">
      <div className="p-4">
        <p className="text-gray-600 mb-6">
          Available dealerships for <span className="font-semibold">{carName} {year}</span>
          {vin && <span className="text-xs text-gray-500 block mt-1">VIN: {vin}</span>}
        </p>
        
        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-gray-600">Loading dealerships...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && dealerships.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No dealerships found for this vehicle.</p>
          </div>
        )}

        {!loading && !error && dealerships.length > 0 && (
          <div className="space-y-4">
            {dealerships.map((dealership) => (
              <div
                key={dealership.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{dealership.name}</h3>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>
                          {dealership.address}, {dealership.city}, {dealership.state} {dealership.zipCode}
                        </span>
                      </div>
                      {dealership.distance && (
                        <p className="text-xs text-gray-500">
                          {formatDistance(dealership.distance)}
                        </p>
                      )}
                      {dealership.rating && (
                        <p className="text-xs">
                          ⭐ {dealership.rating.toFixed(1)} / 5.0
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-3">
                  {dealership.phone && (
                    <a
                      href={`tel:${dealership.phone}`}
                      className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
                    >
                      <Phone className="w-4 h-4" />
                      {formatPhone(dealership.phone)}
                    </a>
                  )}
                  {dealership.email && (
                    <a
                      href={`mailto:${dealership.email}`}
                      className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
                    >
                      <Mail className="w-4 h-4" />
                      {dealership.email}
                    </a>
                  )}
                </div>
                
                <div className="flex gap-2 mt-4">
                  {dealership.website && (
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        window.open(dealership.website, "_blank", "noopener,noreferrer")
                      }}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Visit Website
                    </Button>
                  )}
                  <Button
                    variant="default"
                    className="flex-1"
                    onClick={() => {
                      if (dealership.phone) {
                        window.location.href = `tel:${dealership.phone}`
                      }
                    }}
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Call Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

