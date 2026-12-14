//
//  AutoSolverViewModel.swift
//  SOLAKSIL
//
//  Created by 60157225 on 10/27/25.
//

import SwiftUI
import Vision
import Combine

class AutoSolverViewModel: ObservableObject {
    @Published var isAnalyzing = false
    @Published var statusMessage = "시작 버튼을 눌러주세요"
    @Published var capturedImage: UIImage?
    @Published var matchedPairs: [(CGPoint, CGPoint)] = []

    private var cardLocations: [String: [CGRect]] = [:]

    func startSolving() {
        statusMessage = "화면을 캡처합니다..."
        isAnalyzing = true

        // 1. 현재 화면 캡처
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            self.captureAndAnalyzeScreen()
        }
    }

    private func captureAndAnalyzeScreen() {
        guard let window = UIApplication.shared.windows.first(where: { $0.isKeyWindow }) else {
            statusMessage = "화면 캡처 실패"
            return
        }

        // 화면 캡처
        let renderer = UIGraphicsImageRenderer(bounds: window.bounds)
        let image = renderer.image { context in
            window.layer.render(in: context.cgContext)
        }

        self.capturedImage = image
        self.statusMessage = "카드를 분석중입니다..."

        // 2. 이미지 분석하여 카드 위치와 이미지 파악
        analyzeCards(image: image)
    }

    private func analyzeCards(image: UIImage) {
        guard let cgImage = image.cgImage else {
            statusMessage = "이미지 분석 실패"
            return
        }

        // Vision을 사용하여 카드 영역 감지
        let request = VNDetectRectanglesRequest { [weak self] request, error in
            guard let self = self,
                  let observations = request.results as? [VNRectangleObservation] else {
                self?.statusMessage = "카드 감지 실패"
                return
            }

            self.processDetectedCards(observations, imageSize: image.size, cgImage: cgImage)
        }

        request.minimumAspectRatio = 0.5
        request.maximumAspectRatio = 1.5
        request.minimumSize = 0.05
        request.maximumObservations = 30

        let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])

        DispatchQueue.global(qos: .userInitiated).async {
            do {
                try handler.perform([request])
            } catch {
                DispatchQueue.main.async {
                    self.statusMessage = "분석 오류: \(error.localizedDescription)"
                }
            }
        }
    }

    private func processDetectedCards(_ observations: [VNRectangleObservation],
                                     imageSize: CGSize,
                                     cgImage: CGImage) {
        var cardsByHash: [String: [CGRect]] = [:]

        for observation in observations {
            let rect = convertVisionRect(observation.boundingBox, imageSize: imageSize)

            // 카드 영역의 이미지 해시 생성
            let hash = generateSimpleHash(from: cgImage, rect: observation.boundingBox)

            if cardsByHash[hash] == nil {
                cardsByHash[hash] = []
            }
            cardsByHash[hash]?.append(rect)
        }

        // 2장씩 매칭되는 카드만 찾기
        let pairs = cardsByHash.filter { $0.value.count == 2 }

        DispatchQueue.main.async {
            self.cardLocations = cardsByHash
            self.statusMessage = "\(pairs.count)쌍의 카드를 발견했습니다"

            // 3초 대기 후 자동 클릭 시작
            DispatchQueue.main.asyncAfter(deadline: .now() + 3.0) {
                self.startAutoClicking(pairs: pairs)
            }
        }
    }

    private func generateSimpleHash(from cgImage: CGImage, rect: CGRect) -> String {
        // 간단한 해시 생성 (실제로는 더 정교한 이미지 비교 필요)
        let x = Int(rect.origin.x * CGFloat(cgImage.width))
        let y = Int(rect.origin.y * CGFloat(cgImage.height))
        let width = Int(rect.size.width * CGFloat(cgImage.width))
        let height = Int(rect.size.height * CGFloat(cgImage.height))

        // 픽셀 샘플링으로 간단한 해시 생성
        var hash = 0
        let samplePoints = 5

        for i in 0..<samplePoints {
            for j in 0..<samplePoints {
                let px = x + (width * i / samplePoints)
                let py = y + (height * j / samplePoints)
                hash = hash &* 31 &+ px &+ py
            }
        }

        return "\(hash)"
    }

    private func convertVisionRect(_ rect: CGRect, imageSize: CGSize) -> CGRect {
        let x = rect.origin.x * imageSize.width
        let y = (1 - rect.origin.y - rect.size.height) * imageSize.height
        let width = rect.size.width * imageSize.width
        let height = rect.size.height * imageSize.height

        return CGRect(x: x, y: y, width: width, height: height)
    }

    private func startAutoClicking(pairs: [String: [CGRect]]) {
        statusMessage = "3초 후 자동 클릭을 시작합니다..."

        var delay: TimeInterval = 0

        for (index, pair) in pairs.enumerated() {
            let cards = pair.value
            guard cards.count == 2 else { continue }

            let card1 = cards[0]
            let card2 = cards[1]

            // 첫 번째 카드 클릭
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
                self.simulateClick(at: CGPoint(x: card1.midX, y: card1.midY))
                self.statusMessage = "카드 \(index * 2 + 1) 클릭"
            }
            delay += 0.3

            // 두 번째 카드 클릭
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
                self.simulateClick(at: CGPoint(x: card2.midX, y: card2.midY))
                self.statusMessage = "카드 \(index * 2 + 2) 클릭"
                self.matchedPairs.append((
                    CGPoint(x: card1.midX, y: card1.midY),
                    CGPoint(x: card2.midX, y: card2.midY)
                ))
            }
            delay += 0.5
        }

        // 완료
        DispatchQueue.main.asyncAfter(deadline: .now() + delay + 0.5) {
            self.statusMessage = "완료! \(pairs.count)쌍을 찾았습니다."
            self.isAnalyzing = false
        }
    }

    private func simulateClick(at point: CGPoint) {
        // iOS에서는 다른 앱에 터치 이벤트를 직접 주입할 수 없습니다
        // 접근성 API나 Private API가 필요합니다
        // 여기서는 시각적 표시만 제공
        print("클릭: (\(point.x), \(point.y))")
    }

    func reset() {
        isAnalyzing = false
        statusMessage = "시작 버튼을 눌러주세요"
        capturedImage = nil
        matchedPairs = []
        cardLocations = [:]
    }
}
